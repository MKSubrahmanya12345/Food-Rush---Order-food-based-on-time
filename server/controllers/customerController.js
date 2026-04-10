// FoodRush — controllers/customerController.js

// ??$$$ OLD CODE (commented out — previous version without consistent response format)
// const pool = require('../config/db');
// const { v4: uuidv4 } = require('uuid');
// const bcrypt = require('bcryptjs');
//
// exports.getAllCustomers = async (req, res) => {
//   try {
//     const [rows] = await pool.query('SELECT * FROM customers');
//     res.json(rows);
//   } catch (err) {
//     res.status(500).json({ error: err.message });
//   }
// };
//
// exports.getCustomer = async (req, res) => {
//   try {
//     const [rows] = await pool.query(
//       'SELECT * FROM customers WHERE customer_id = ?',
//       [req.params.id]
//     );
//     if (!rows.length) return res.status(404).json({ error: 'Customer not found' });
//     res.json(rows[0]);
//   } catch (err) {
//     res.status(500).json({ error: err.message });
//   }
// };
//
// exports.createCustomer = async (req, res) => {
//   const { full_name, email, phone, password, address, latitude, longitude } = req.body;
//   try {
//     const id           = uuidv4();
//     const password_hash = await bcrypt.hash(password, 10);
//     await pool.query(
//       `INSERT INTO customers
//         (customer_id, full_name, email, phone, password_hash, address, latitude, longitude)
//        VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
//       [id, full_name, email, phone, password_hash, address, latitude, longitude]
//     );
//     res.status(201).json({ message: 'Customer created', customer_id: id });
//   } catch (err) {
//     res.status(500).json({ error: err.message });
//   }
// };
//
// exports.updateCustomer = async (req, res) => {
//   const { full_name, address, latitude, longitude } = req.body;
//   try {
//     await pool.query(
//       `UPDATE customers SET full_name=?, address=?, latitude=?, longitude=?
//        WHERE customer_id=?`,
//       [full_name, address, latitude, longitude, req.params.id]
//     );
//     res.json({ message: 'Customer updated' });
//   } catch (err) {
//     res.status(500).json({ error: err.message });
//   }
// };
//
// exports.deleteCustomer = async (req, res) => {
//   try {
//     await pool.query('DELETE FROM customers WHERE customer_id = ?', [req.params.id]);
//     res.json({ message: 'Customer deleted' });
//   } catch (err) {
//     res.status(500).json({ error: err.message });
//   }
// };

// ??$$$ NEW CODE — consistent response format { success, data/error }
const pool = require('../config/db');

// ??$$$ GET /api/customers — get all customers (admin use)
exports.getAllCustomers = async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT customer_id, full_name, email, phone, address, latitude, longitude, avg_order_value, total_orders, is_active, created_at FROM customers'
    );
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// ??$$$ GET /api/customers/:id — get single customer
exports.getCustomer = async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT customer_id, full_name, email, phone, address, latitude, longitude, avg_order_value, total_orders, is_active, created_at FROM customers WHERE customer_id = ?',
      [req.params.id]
    );
    if (!rows.length) {
      return res.status(404).json({ success: false, error: 'Customer not found' });
    }
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// ??$$$ PUT /api/customers/:id — update customer
exports.updateCustomer = async (req, res) => {
  const { full_name, address, latitude, longitude } = req.body;
  try {
    const [result] = await pool.query(
      `UPDATE customers SET full_name = ?, address = ?, latitude = ?, longitude = ?
       WHERE customer_id = ?`,
      [full_name, address, latitude, longitude, req.params.id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, error: 'Customer not found' });
    }
    res.json({ success: true, data: { message: 'Customer updated successfully' } });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// ??$$$ DELETE /api/customers/:id — soft delete (set is_active = false)
exports.deleteCustomer = async (req, res) => {
  try {
    const [result] = await pool.query(
      'UPDATE customers SET is_active = false WHERE customer_id = ?',
      [req.params.id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, error: 'Customer not found' });
    }
    res.json({ success: true, data: { message: 'Customer deactivated successfully' } });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// ??$$$ GET /api/customers/:id/orders — full order history with restaurant name and items
exports.getCustomerOrders = async (req, res) => {
  try {
    const [orders] = await pool.query(
      `SELECT o.order_id, o.status, o.delivery_address, o.subtotal, o.delivery_fee,
              o.surge_multiplier, o.total_amount, o.special_notes, o.placed_at,
              o.confirmed_at, o.cancelled_at, o.cancel_reason,
              r.name AS restaurant_name, r.cuisine_type
       FROM orders o
       JOIN restaurants r ON o.restaurant_id = r.restaurant_id
       WHERE o.customer_id = ?
       ORDER BY o.placed_at DESC`,
      [req.params.id]
    );

    // Fetch items for each order
    for (let i = 0; i < orders.length; i++) {
      const [items] = await pool.query(
        `SELECT oi.item_id, oi.quantity, oi.unit_price, oi.customizations, oi.item_subtotal,
                mi.name AS item_name, mi.description, mi.category
         FROM order_items oi
         JOIN menu_items mi ON oi.menu_item_id = mi.menu_item_id
         WHERE oi.order_id = ?`,
        [orders[i].order_id]
      );
      orders[i].items = items;
    }

    res.json({ success: true, data: orders });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};