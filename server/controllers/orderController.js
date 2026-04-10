// FoodRush — controllers/orderController.js
const pool = require('../config/db');
const { v4: uuidv4 } = require('uuid');

// ??$$$ Helper — calculate haversine distance between two coordinates (returns km)
function haversineDistance(lat1, lng1, lat2, lng2) {
  const R = 6371; // Earth radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2)
          + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180)
          * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// ??$$$ Helper — get current surge multiplier based on hour
function getSurgeMultiplier() {
  const hour = new Date().getHours();
  // Lunch rush: 12-14, Dinner rush: 19-22
  if ((hour >= 12 && hour <= 14) || (hour >= 19 && hour <= 22)) {
    return 1.3;
  }
  return 1.0;
}

// ??$$$ POST /api/orders — place a new order
exports.placeOrder = async (req, res) => {
  const { customer_id, restaurant_id, items, delivery_address, delivery_latitude, delivery_longitude, special_notes } = req.body;
  try {
    // 1. Validate all menu_item_ids belong to the given restaurant
    const itemIds = items.map(i => i.menu_item_id);
    const placeholders = itemIds.map(() => '?').join(',');
    const [menuItems] = await pool.query(
      `SELECT menu_item_id, price, name FROM menu_items
       WHERE menu_item_id IN (${placeholders}) AND restaurant_id = ?`,
      [...itemIds, restaurant_id]
    );

    if (menuItems.length !== itemIds.length) {
      return res.status(400).json({
        success: false,
        error: 'One or more menu items do not belong to the specified restaurant'
      });
    }

    // Build a price lookup map
    const priceMap = {};
    menuItems.forEach(mi => { priceMap[mi.menu_item_id] = mi.price; });

    // 2. Calculate subtotal
    let subtotal = 0;
    const orderItems = items.map(item => {
      const unitPrice = parseFloat(priceMap[item.menu_item_id]);
      const qty = parseInt(item.quantity);
      const itemSubtotal = unitPrice * qty;
      subtotal += itemSubtotal;
      return {
        item_id: uuidv4(),
        menu_item_id: item.menu_item_id,
        quantity: qty,
        unit_price: unitPrice,
        customizations: item.customizations || null,
        item_subtotal: itemSubtotal
      };
    });

    // 3. Calculate delivery_fee = distance_km * 5
    const [restaurants] = await pool.query(
      'SELECT latitude, longitude FROM restaurants WHERE restaurant_id = ?',
      [restaurant_id]
    );
    const restLat = parseFloat(restaurants[0].latitude);
    const restLng = parseFloat(restaurants[0].longitude);
    const distanceKm = haversineDistance(restLat, restLng, parseFloat(delivery_latitude), parseFloat(delivery_longitude));
    const deliveryFee = Math.round(distanceKm * 5 * 100) / 100; // ₹5 per km

    // 4. Calculate surge multiplier
    const surgeMultiplier = getSurgeMultiplier();

    // 5. Calculate total
    const totalAmount = Math.round((subtotal + deliveryFee) * surgeMultiplier * 100) / 100;

    // 6. Insert into orders table
    const orderId = uuidv4();
    await pool.query(
      `INSERT INTO orders
        (order_id, customer_id, restaurant_id, status, delivery_address,
         delivery_latitude, delivery_longitude, subtotal, delivery_fee,
         surge_multiplier, total_amount, special_notes, placed_at)
       VALUES (?, ?, ?, 'placed', ?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
      [orderId, customer_id, restaurant_id, delivery_address,
       delivery_latitude, delivery_longitude, subtotal, deliveryFee,
       surgeMultiplier, totalAmount, special_notes || null]
    );

    // 7. Insert all items into order_items table
    for (const oi of orderItems) {
      await pool.query(
        `INSERT INTO order_items
          (item_id, order_id, menu_item_id, quantity, unit_price, customizations, item_subtotal)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [oi.item_id, orderId, oi.menu_item_id, oi.quantity, oi.unit_price, oi.customizations, oi.item_subtotal]
      );
    }

    // 8. Create a pending payment record
    const paymentId = uuidv4();
    await pool.query(
      `INSERT INTO payments (payment_id, order_id, customer_id, amount, method, status)
       VALUES (?, ?, ?, ?, 'pending', 'pending')`,
      [paymentId, orderId, customer_id, totalAmount]
    );

    // 9. Return full order with items
    res.status(201).json({
      success: true,
      data: {
        order_id: orderId,
        customer_id,
        restaurant_id,
        status: 'placed',
        delivery_address,
        subtotal,
        delivery_fee: deliveryFee,
        surge_multiplier: surgeMultiplier,
        total_amount: totalAmount,
        distance_km: Math.round(distanceKm * 100) / 100,
        special_notes: special_notes || null,
        payment_id: paymentId,
        items: orderItems
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// ??$$$ GET /api/orders/:id — get order with items, delivery info, payment info
exports.getOrder = async (req, res) => {
  try {
    const [orders] = await pool.query(
      `SELECT o.*, r.name AS restaurant_name, r.cuisine_type
       FROM orders o
       JOIN restaurants r ON o.restaurant_id = r.restaurant_id
       WHERE o.order_id = ?`,
      [req.params.id]
    );
    if (!orders.length) {
      return res.status(404).json({ success: false, error: 'Order not found' });
    }

    const order = orders[0];

    // Get order items
    const [items] = await pool.query(
      `SELECT oi.*, mi.name AS item_name, mi.description, mi.category
       FROM order_items oi
       JOIN menu_items mi ON oi.menu_item_id = mi.menu_item_id
       WHERE oi.order_id = ?`,
      [req.params.id]
    );
    order.items = items;

    // Get delivery info if exists
    const [deliveries] = await pool.query(
      `SELECT d.*, dr.full_name AS driver_name, dr.phone AS driver_phone, dr.vehicle_type
       FROM deliveries d
       JOIN drivers dr ON d.driver_id = dr.driver_id
       WHERE d.order_id = ?`,
      [req.params.id]
    );
    order.delivery = deliveries.length ? deliveries[0] : null;

    // Get payment info
    const [payments] = await pool.query(
      'SELECT * FROM payments WHERE order_id = ?',
      [req.params.id]
    );
    order.payment = payments.length ? payments[0] : null;

    res.json({ success: true, data: order });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// ??$$$ PUT /api/orders/:id/status — update order status
exports.updateOrderStatus = async (req, res) => {
  const { status } = req.body;
  try {
    const updateFields = { status };
    if (status === 'confirmed') {
      await pool.query(
        'UPDATE orders SET status = ?, confirmed_at = NOW() WHERE order_id = ?',
        [status, req.params.id]
      );
    } else {
      await pool.query(
        'UPDATE orders SET status = ? WHERE order_id = ?',
        [status, req.params.id]
      );
    }
    res.json({ success: true, data: { message: `Order status updated to ${status}` } });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// ??$$$ PUT /api/orders/:id/cancel — cancel order
exports.cancelOrder = async (req, res) => {
  const { cancel_reason } = req.body;
  try {
    const [result] = await pool.query(
      `UPDATE orders SET status = 'cancelled', cancelled_at = NOW(), cancel_reason = ?
       WHERE order_id = ?`,
      [cancel_reason || 'No reason provided', req.params.id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, error: 'Order not found' });
    }

    // Also update payment to 'failed'
    await pool.query(
      "UPDATE payments SET status = 'failed' WHERE order_id = ?",
      [req.params.id]
    );

    res.json({ success: true, data: { message: 'Order cancelled successfully' } });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// ??$$$ GET /api/orders/active — all orders not delivered or cancelled
exports.getActiveOrders = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT o.*, r.name AS restaurant_name
       FROM orders o
       JOIN restaurants r ON o.restaurant_id = r.restaurant_id
       WHERE o.status NOT IN ('delivered', 'cancelled')
       ORDER BY o.placed_at DESC`
    );
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
