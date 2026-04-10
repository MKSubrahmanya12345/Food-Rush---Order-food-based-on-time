// FoodRush — controllers/paymentController.js
const pool = require('../config/db');

// ??$$$ GET /api/payments/:id — get payment by id
exports.getPayment = async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM payments WHERE payment_id = ?',
      [req.params.id]
    );
    if (!rows.length) {
      return res.status(404).json({ success: false, error: 'Payment not found' });
    }
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// ??$$$ PUT /api/payments/:id/status — update payment status
exports.updatePaymentStatus = async (req, res) => {
  const { status, method, gateway_txn_id } = req.body;
  try {
    let query = 'UPDATE payments SET status = ?';
    const params = [status];

    if (method) {
      query += ', method = ?';
      params.push(method);
    }
    if (gateway_txn_id) {
      query += ', gateway_txn_id = ?';
      params.push(gateway_txn_id);
    }
    if (status === 'success') {
      query += ', paid_at = NOW()';
    }

    query += ' WHERE payment_id = ?';
    params.push(req.params.id);

    const [result] = await pool.query(query, params);
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, error: 'Payment not found' });
    }
    res.json({ success: true, data: { message: `Payment status updated to ${status}` } });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// ??$$$ POST /api/payments/:id/refund — set status to 'refunded'
exports.refundPayment = async (req, res) => {
  try {
    const [result] = await pool.query(
      "UPDATE payments SET status = 'refunded' WHERE payment_id = ?",
      [req.params.id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, error: 'Payment not found' });
    }
    res.json({ success: true, data: { message: 'Payment refunded successfully' } });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// ??$$$ GET /api/payments/order/:orderId — get payment for a specific order
exports.getPaymentByOrder = async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM payments WHERE order_id = ?',
      [req.params.orderId]
    );
    if (!rows.length) {
      return res.status(404).json({ success: false, error: 'Payment not found for this order' });
    }
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
