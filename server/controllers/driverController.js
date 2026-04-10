// FoodRush — controllers/driverController.js
const pool = require('../config/db');

// ??$$$ GET /api/drivers — get all drivers
exports.getAllDrivers = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT driver_id, full_name, phone, vehicle_type, license_plate,
              latitude, longitude, status, location_updated_at,
              rating, total_deliveries, avg_delivery_time, acceptance_rate, joined_at
       FROM drivers`
    );
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// ??$$$ GET /api/drivers/:id — get single driver
exports.getDriver = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT driver_id, full_name, phone, vehicle_type, license_plate,
              latitude, longitude, status, location_updated_at,
              rating, total_deliveries, avg_delivery_time, acceptance_rate, joined_at
       FROM drivers WHERE driver_id = ?`,
      [req.params.id]
    );
    if (!rows.length) {
      return res.status(404).json({ success: false, error: 'Driver not found' });
    }
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// ??$$$ PUT /api/drivers/:id/location — update driver location
exports.updateLocation = async (req, res) => {
  const { latitude, longitude } = req.body;
  try {
    const [result] = await pool.query(
      `UPDATE drivers SET latitude = ?, longitude = ?, location_updated_at = NOW()
       WHERE driver_id = ?`,
      [latitude, longitude, req.params.id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, error: 'Driver not found' });
    }
    res.json({ success: true, data: { message: 'Location updated successfully' } });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// ??$$$ PUT /api/drivers/:id/status — update driver status (available/busy/offline)
exports.updateStatus = async (req, res) => {
  const { status } = req.body;
  const validStatuses = ['available', 'busy', 'offline'];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ success: false, error: `Status must be one of: ${validStatuses.join(', ')}` });
  }
  try {
    const [result] = await pool.query(
      'UPDATE drivers SET status = ? WHERE driver_id = ?',
      [status, req.params.id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, error: 'Driver not found' });
    }
    res.json({ success: true, data: { message: `Driver status updated to ${status}` } });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// ??$$$ GET /api/drivers/available?lat=&lng= — find available drivers sorted by distance
exports.getAvailableDrivers = async (req, res) => {
  const { lat, lng } = req.query;
  if (!lat || !lng) {
    return res.status(400).json({ success: false, error: 'lat and lng query params are required' });
  }
  try {
    const [rows] = await pool.query(
      `SELECT driver_id, full_name, phone, vehicle_type, latitude, longitude,
              rating, total_deliveries, avg_delivery_time,
        (6371 * ACOS(
          COS(RADIANS(?)) * COS(RADIANS(latitude))
          * COS(RADIANS(longitude) - RADIANS(?))
          + SIN(RADIANS(?)) * SIN(RADIANS(latitude))
        )) AS distance_km
       FROM drivers
       WHERE status = 'available'
       HAVING distance_km IS NOT NULL
       ORDER BY distance_km ASC`,
      [parseFloat(lat), parseFloat(lng), parseFloat(lat)]
    );
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// ??$$$ GET /api/drivers/:id/deliveries — delivery history for a driver
exports.getDriverDeliveries = async (req, res) => {
  try {
    const [deliveries] = await pool.query(
      `SELECT d.delivery_id, d.status, d.assigned_at, d.picked_up_at, d.delivered_at,
              d.predicted_eta_min, d.actual_duration_min, d.distance_km,
              o.order_id, o.delivery_address, o.total_amount,
              r.name AS restaurant_name
       FROM deliveries d
       JOIN orders o ON d.order_id = o.order_id
       JOIN restaurants r ON o.restaurant_id = r.restaurant_id
       WHERE d.driver_id = ?
       ORDER BY d.assigned_at DESC`,
      [req.params.id]
    );
    res.json({ success: true, data: deliveries });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
