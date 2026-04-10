// FoodRush — controllers/restaurantController.js
const pool = require('../config/db');
const { v4: uuidv4 } = require('uuid');

// ??$$$ GET /api/restaurants — get all open restaurants
exports.getAllRestaurants = async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM restaurants WHERE is_open = true ORDER BY rating DESC'
    );
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// ??$$$ GET /api/restaurants/:id — get one restaurant with its full menu
exports.getRestaurant = async (req, res) => {
  try {
    const [restaurants] = await pool.query(
      'SELECT * FROM restaurants WHERE restaurant_id = ?',
      [req.params.id]
    );
    if (!restaurants.length) {
      return res.status(404).json({ success: false, error: 'Restaurant not found' });
    }

    const [menuItems] = await pool.query(
      'SELECT * FROM menu_items WHERE restaurant_id = ? ORDER BY category, name',
      [req.params.id]
    );

    const restaurant = restaurants[0];
    restaurant.menu = menuItems;

    res.json({ success: true, data: restaurant });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// ??$$$ POST /api/restaurants — create new restaurant
exports.createRestaurant = async (req, res) => {
  const {
    name, cuisine_type, description, logo_url, address,
    city, latitude, longitude, avg_prep_time, delivery_radius
  } = req.body;
  try {
    const id = uuidv4();
    await pool.query(
      `INSERT INTO restaurants
        (restaurant_id, name, cuisine_type, description, logo_url, address,
         city, latitude, longitude, avg_prep_time, delivery_radius)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, name, cuisine_type, description, logo_url, address,
       city, latitude, longitude, avg_prep_time, delivery_radius]
    );
    res.status(201).json({ success: true, data: { restaurant_id: id, message: 'Restaurant created' } });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// ??$$$ PUT /api/restaurants/:id — update restaurant
exports.updateRestaurant = async (req, res) => {
  const {
    name, cuisine_type, description, logo_url, address,
    city, latitude, longitude, is_open, avg_prep_time, delivery_radius
  } = req.body;
  try {
    const [result] = await pool.query(
      `UPDATE restaurants SET
        name = ?, cuisine_type = ?, description = ?, logo_url = ?, address = ?,
        city = ?, latitude = ?, longitude = ?, is_open = ?, avg_prep_time = ?, delivery_radius = ?
       WHERE restaurant_id = ?`,
      [name, cuisine_type, description, logo_url, address,
       city, latitude, longitude, is_open, avg_prep_time, delivery_radius, req.params.id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, error: 'Restaurant not found' });
    }
    res.json({ success: true, data: { message: 'Restaurant updated successfully' } });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// ??$$$ DELETE /api/restaurants/:id — delete restaurant
exports.deleteRestaurant = async (req, res) => {
  try {
    const [result] = await pool.query(
      'DELETE FROM restaurants WHERE restaurant_id = ?',
      [req.params.id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, error: 'Restaurant not found' });
    }
    res.json({ success: true, data: { message: 'Restaurant deleted successfully' } });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// ??$$$ GET /api/restaurants/nearby?lat=&lng=&radius= — haversine distance search
exports.getNearbyRestaurants = async (req, res) => {
  const { lat, lng, radius } = req.query;
  if (!lat || !lng || !radius) {
    return res.status(400).json({ success: false, error: 'lat, lng, and radius query params are required' });
  }
  try {
    const [rows] = await pool.query(
      `SELECT *,
        (6371 * ACOS(
          COS(RADIANS(?)) * COS(RADIANS(latitude))
          * COS(RADIANS(longitude) - RADIANS(?))
          + SIN(RADIANS(?)) * SIN(RADIANS(latitude))
        )) AS distance_km
       FROM restaurants
       WHERE is_open = true
       HAVING distance_km <= ?
       ORDER BY distance_km ASC`,
      [parseFloat(lat), parseFloat(lng), parseFloat(lat), parseFloat(radius)]
    );
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
