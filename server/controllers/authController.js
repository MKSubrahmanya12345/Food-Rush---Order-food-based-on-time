// FoodRush — controllers/authController.js
const pool   = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt    = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');

// ??$$$ Helper — sign JWT with id, role, 7-day expiry
const signToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: '7d' });
};

// ??$$$ POST /api/auth/register/customer
exports.registerCustomer = async (req, res) => {
  const { full_name, email, phone, password, address, latitude, longitude } = req.body;
  try {
    const id            = uuidv4();
    const password_hash = await bcrypt.hash(password, 10);

    await pool.query(
      `INSERT INTO customers
        (customer_id, full_name, email, phone, password_hash, address, latitude, longitude)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, full_name, email, phone, password_hash, address, latitude || null, longitude || null]
    );

    const token = signToken(id, 'customer');
    res.status(201).json({
      success: true,
      data: { customer_id: id, token, role: 'customer' }
    });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ success: false, error: 'Email already registered.' });
    }
    res.status(500).json({ success: false, error: err.message });
  }
};

// ??$$$ POST /api/auth/register/driver
exports.registerDriver = async (req, res) => {
  const { full_name, phone, password, vehicle_type, license_plate, latitude, longitude } = req.body;
  try {
    const id            = uuidv4();
    const password_hash = await bcrypt.hash(password, 10);

    await pool.query(
      `INSERT INTO drivers
        (driver_id, full_name, phone, password_hash, vehicle_type, license_plate, latitude, longitude)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, full_name, phone, password_hash, vehicle_type, license_plate, latitude || null, longitude || null]
    );

    const token = signToken(id, 'driver');
    res.status(201).json({
      success: true,
      data: { driver_id: id, token, role: 'driver' }
    });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ success: false, error: 'Phone number already registered.' });
    }
    res.status(500).json({ success: false, error: err.message });
  }
};

// ??$$$ POST /api/auth/login/customer
exports.loginCustomer = async (req, res) => {
  const { email, password } = req.body;
  try {
    const [rows] = await pool.query(
      'SELECT * FROM customers WHERE email = ? AND is_active = true',
      [email]
    );
    if (!rows.length) {
      return res.status(401).json({ success: false, error: 'Invalid email or password.' });
    }

    const customer = rows[0];
    const match    = await bcrypt.compare(password, customer.password_hash);
    if (!match) {
      return res.status(401).json({ success: false, error: 'Invalid email or password.' });
    }

    const token = signToken(customer.customer_id, 'customer');
    res.json({
      success: true,
      data: {
        customer_id: customer.customer_id,
        full_name:   customer.full_name,
        email:       customer.email,
        token,
        role: 'customer'
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// ??$$$ POST /api/auth/login/driver
exports.loginDriver = async (req, res) => {
  const { phone, password } = req.body;
  try {
    const [rows] = await pool.query(
      'SELECT * FROM drivers WHERE phone = ?',
      [phone]
    );
    if (!rows.length) {
      return res.status(401).json({ success: false, error: 'Invalid phone or password.' });
    }

    const driver = rows[0];
    const match  = await bcrypt.compare(password, driver.password_hash);
    if (!match) {
      return res.status(401).json({ success: false, error: 'Invalid phone or password.' });
    }

    const token = signToken(driver.driver_id, 'driver');
    res.json({
      success: true,
      data: {
        driver_id: driver.driver_id,
        full_name: driver.full_name,
        phone:     driver.phone,
        token,
        role: 'driver'
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
