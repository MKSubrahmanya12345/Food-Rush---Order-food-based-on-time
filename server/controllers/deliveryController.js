// FoodRush — controllers/deliveryController.js
const pool = require('../config/db');
const { v4: uuidv4 } = require('uuid');
const { spawn } = require('child_process');
const path = require('path');

// ??$$$ Helper — run a Python script and return parsed JSON output
function runPythonScript(scriptName, inputJson) {
  return new Promise((resolve, reject) => {
    const scriptPath = path.join(__dirname, '..', 'ml', scriptName);
    const proc = spawn('python', [scriptPath, JSON.stringify(inputJson)]);

    let stdout = '';
    let stderr = '';

    proc.stdout.on('data', (data) => { stdout += data.toString(); });
    proc.stderr.on('data', (data) => { stderr += data.toString(); });

    proc.on('close', (code) => {
      if (code !== 0) {
        return reject(new Error(`Python script ${scriptName} exited with code ${code}: ${stderr}`));
      }
      try {
        const result = JSON.parse(stdout.trim());
        resolve(result);
      } catch (parseErr) {
        reject(new Error(`Failed to parse Python output: ${stdout}`));
      }
    });
  });
}

// ??$$$ POST /api/deliveries/assign — assign nearest available driver to an order
exports.assignDriver = async (req, res) => {
  const { order_id } = req.body;
  try {
    // 1. Get order's delivery lat/lng and restaurant info
    const [orders] = await pool.query(
      `SELECT o.order_id, o.delivery_latitude, o.delivery_longitude, o.restaurant_id,
              r.latitude AS rest_lat, r.longitude AS rest_lng, r.avg_prep_time
       FROM orders o
       JOIN restaurants r ON o.restaurant_id = r.restaurant_id
       WHERE o.order_id = ?`,
      [order_id]
    );
    if (!orders.length) {
      return res.status(404).json({ success: false, error: 'Order not found' });
    }
    const order = orders[0];

    // 2. Find nearest available driver using haversine
    const [drivers] = await pool.query(
      `SELECT driver_id, full_name, phone, vehicle_type, latitude, longitude,
              rating, avg_delivery_time,
        (6371 * ACOS(
          COS(RADIANS(?)) * COS(RADIANS(latitude))
          * COS(RADIANS(longitude) - RADIANS(?))
          + SIN(RADIANS(?)) * SIN(RADIANS(latitude))
        )) AS distance_km
       FROM drivers
       WHERE status = 'available'
       HAVING distance_km IS NOT NULL
       ORDER BY distance_km ASC
       LIMIT 1`,
      [parseFloat(order.rest_lat), parseFloat(order.rest_lng), parseFloat(order.rest_lat)]
    );

    if (!drivers.length) {
      return res.status(404).json({ success: false, error: 'No available drivers nearby' });
    }
    const driver = drivers[0];

    // 3. Calculate distance from restaurant to delivery location
    const R = 6371;
    const dLat = (parseFloat(order.delivery_latitude) - parseFloat(order.rest_lat)) * Math.PI / 180;
    const dLng = (parseFloat(order.delivery_longitude) - parseFloat(order.rest_lng)) * Math.PI / 180;
    const a = Math.sin(dLat / 2) ** 2
            + Math.cos(parseFloat(order.rest_lat) * Math.PI / 180)
            * Math.cos(parseFloat(order.delivery_latitude) * Math.PI / 180)
            * Math.sin(dLng / 2) ** 2;
    const distanceKm = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    // 4. Prepare features for ETA prediction
    const now = new Date();
    const features = {
      distance_km: Math.round(distanceKm * 100) / 100,
      driver_rating: parseFloat(driver.rating) || 4.0,
      avg_prep_time: parseInt(order.avg_prep_time) || 20,
      traffic_score: Math.random() * 0.6 + 0.2, // simulate traffic 0.2 - 0.8
      hour_of_day: now.getHours(),
      day_of_week: now.getDay(),
      vehicle_type: driver.vehicle_type || 'bike',
      driver_avg_delivery_time: parseFloat(driver.avg_delivery_time) || 30
    };

    // 5. Call Python predict_eta.py
    let prediction;
    try {
      prediction = await runPythonScript('predict_eta.py', features);
    } catch (mlErr) {
      // If ML model isn't available, use a simple fallback formula
      console.warn('ML prediction failed, using fallback:', mlErr.message);
      const fallbackEta = features.distance_km * 4 + features.avg_prep_time + features.traffic_score * features.distance_km * 2;
      prediction = {
        predicted_eta: Math.round(fallbackEta * 100) / 100,
        lower_bound: Math.round(fallbackEta * 0.85 * 100) / 100,
        upper_bound: Math.round(fallbackEta * 1.15 * 100) / 100,
        confidence: 0.75,
        model_version: 'fallback'
      };
    }

    // 6. Insert into deliveries table
    const deliveryId = uuidv4();
    await pool.query(
      `INSERT INTO deliveries
        (delivery_id, order_id, driver_id, status, assigned_at,
         predicted_eta_min, distance_km, traffic_score,
         eta_confidence, eta_lower_bound, eta_upper_bound)
       VALUES (?, ?, ?, 'assigned', NOW(), ?, ?, ?, ?, ?, ?)`,
      [deliveryId, order_id, driver.driver_id,
       prediction.predicted_eta, Math.round(distanceKm * 100) / 100,
       features.traffic_score, prediction.confidence,
       prediction.lower_bound, prediction.upper_bound]
    );

    // 7. Update driver status to 'busy'
    await pool.query(
      "UPDATE drivers SET status = 'busy' WHERE driver_id = ?",
      [driver.driver_id]
    );

    // 8. Update order status to 'confirmed'
    await pool.query(
      "UPDATE orders SET status = 'confirmed', confirmed_at = NOW() WHERE order_id = ?",
      [order_id]
    );

    // 9. Return delivery record with driver info and ETA
    res.status(201).json({
      success: true,
      data: {
        delivery_id: deliveryId,
        order_id,
        driver: {
          driver_id: driver.driver_id,
          full_name: driver.full_name,
          phone: driver.phone,
          vehicle_type: driver.vehicle_type
        },
        distance_km: Math.round(distanceKm * 100) / 100,
        predicted_eta_min: prediction.predicted_eta,
        eta_lower_bound: prediction.lower_bound,
        eta_upper_bound: prediction.upper_bound,
        eta_confidence: prediction.confidence,
        model_version: prediction.model_version
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// ??$$$ PUT /api/deliveries/:id/status — update delivery status
exports.updateDeliveryStatus = async (req, res) => {
  const { status } = req.body;
  const validStatuses = ['en_route', 'picked_up', 'delivered', 'failed'];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ success: false, error: `Status must be one of: ${validStatuses.join(', ')}` });
  }

  try {
    // Get current delivery info
    const [deliveries] = await pool.query(
      'SELECT * FROM deliveries WHERE delivery_id = ?',
      [req.params.id]
    );
    if (!deliveries.length) {
      return res.status(404).json({ success: false, error: 'Delivery not found' });
    }
    const delivery = deliveries[0];

    if (status === 'picked_up') {
      await pool.query(
        "UPDATE deliveries SET status = 'picked_up', picked_up_at = NOW() WHERE delivery_id = ?",
        [req.params.id]
      );
    } else if (status === 'delivered') {
      // 1. Set delivered_at = NOW()
      await pool.query(
        "UPDATE deliveries SET status = 'delivered', delivered_at = NOW() WHERE delivery_id = ?",
        [req.params.id]
      );

      // 2. Calculate actual_duration_min
      const [updatedDelivery] = await pool.query(
        'SELECT *, TIMESTAMPDIFF(MINUTE, assigned_at, delivered_at) AS calc_duration FROM deliveries WHERE delivery_id = ?',
        [req.params.id]
      );
      const actualDuration = updatedDelivery[0].calc_duration || 0;

      await pool.query(
        'UPDATE deliveries SET actual_duration_min = ? WHERE delivery_id = ?',
        [actualDuration, req.params.id]
      );

      // 3. Update driver: total_deliveries+1, recalculate avg_delivery_time, set status='available'
      await pool.query(
        `UPDATE drivers SET
          total_deliveries = total_deliveries + 1,
          avg_delivery_time = ((avg_delivery_time * total_deliveries) + ?) / (total_deliveries + 1),
          status = 'available'
         WHERE driver_id = ?`,
        [actualDuration, delivery.driver_id]
      );

      // 4. Update order status to 'delivered'
      await pool.query(
        "UPDATE orders SET status = 'delivered' WHERE order_id = ?",
        [delivery.order_id]
      );

      // 5. Update payment status to 'success'
      await pool.query(
        "UPDATE payments SET status = 'success', paid_at = NOW() WHERE order_id = ?",
        [delivery.order_id]
      );

      // 6. Insert into model_feedback table
      const now = new Date();
      const feedbackId = uuidv4();
      const predictedEta = parseFloat(delivery.predicted_eta_min) || 0;
      const errorDelta = predictedEta - actualDuration;
      const absError = Math.abs(errorDelta);

      const featureVector = JSON.stringify({
        distance_km: delivery.distance_km,
        traffic_score: delivery.traffic_score,
        predicted_eta: predictedEta
      });

      await pool.query(
        `INSERT INTO model_feedback
          (feedback_id, delivery_id, model_version, predicted_eta, actual_eta,
           error_delta, abs_error, feature_vector, traffic_score,
           hour_of_day, day_of_week, used_for_training, created_at)
         VALUES (?, ?, 'v1', ?, ?, ?, ?, ?, ?, ?, ?, false, NOW())`,
        [feedbackId, req.params.id, predictedEta, actualDuration,
         errorDelta, absError, featureVector, delivery.traffic_score || 0.5,
         now.getHours(), now.getDay()]
      );

      // 7. Trigger online_learn.py with the new data point (fire and forget)
      try {
        const onlineData = {
          distance_km: parseFloat(delivery.distance_km) || 5,
          driver_rating: 4.0,
          avg_prep_time: 20,
          traffic_score: parseFloat(delivery.traffic_score) || 0.5,
          hour_of_day: now.getHours(),
          day_of_week: now.getDay(),
          vehicle_type: 'bike',
          actual_eta: actualDuration
        };
        runPythonScript('online_learn.py', onlineData).catch(e =>
          console.warn('Online learning failed (non-critical):', e.message)
        );
      } catch (olErr) {
        console.warn('Online learning trigger failed (non-critical):', olErr.message);
      }

    } else if (status === 'en_route') {
      await pool.query(
        "UPDATE deliveries SET status = 'en_route' WHERE delivery_id = ?",
        [req.params.id]
      );
    } else if (status === 'failed') {
      await pool.query(
        "UPDATE deliveries SET status = 'failed' WHERE delivery_id = ?",
        [req.params.id]
      );
      // Set driver back to available
      await pool.query(
        "UPDATE drivers SET status = 'available' WHERE driver_id = ?",
        [delivery.driver_id]
      );
    }

    res.json({ success: true, data: { message: `Delivery status updated to ${status}` } });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// ??$$$ GET /api/deliveries/:id — get delivery with driver and order info
exports.getDelivery = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT d.*,
              dr.full_name AS driver_name, dr.phone AS driver_phone,
              dr.vehicle_type, dr.rating AS driver_rating,
              o.delivery_address, o.total_amount, o.status AS order_status,
              r.name AS restaurant_name
       FROM deliveries d
       JOIN drivers dr ON d.driver_id = dr.driver_id
       JOIN orders o ON d.order_id = o.order_id
       JOIN restaurants r ON o.restaurant_id = r.restaurant_id
       WHERE d.delivery_id = ?`,
      [req.params.id]
    );
    if (!rows.length) {
      return res.status(404).json({ success: false, error: 'Delivery not found' });
    }
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
