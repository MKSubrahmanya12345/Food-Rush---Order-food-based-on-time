// FoodRush — index.js

// ??$$$ OLD CODE (commented out — previous version)
// const express = require('express');
// const cors    = require('cors');
// require('dotenv').config();
//
// const app = express();
//
// app.use(cors());
// app.use(express.json());
//
// // Routes
// app.use('/api/customers',    require('./routes/customers'));
// app.use('/api/restaurants',  require('./routes/restaurants'));
// app.use('/api/drivers',      require('./routes/drivers'));
// app.use('/api/orders',       require('./routes/orders'));
//
// app.get('/health', (req, res) => {
//   res.json({ status: 'ok', service: 'FoodRush API' });
// });
//
// const PORT = process.env.PORT || 5000;
// app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));

// ??$$$ NEW CODE — full route registration with error handler
const express      = require('express');
const cors         = require('cors');
const errorHandler = require('./middleware/errorHandler');
require('dotenv').config();

const app = express();

app.use(cors());
app.use(express.json());

// ??$$$ Routes
app.use('/api/auth',        require('./routes/auth'));
app.use('/api/customers',   require('./routes/customers'));
app.use('/api/restaurants', require('./routes/restaurants'));
app.use('/api/drivers',     require('./routes/drivers'));
app.use('/api/orders',      require('./routes/orders'));
app.use('/api/deliveries',  require('./routes/deliveries'));
app.use('/api/payments',    require('./routes/payments'));
app.use('/api/ml',          require('./routes/ml'));

// ??$$$ Health check
app.get('/health', (req, res) => {
  res.json({ success: true, data: { status: 'ok', service: 'FoodRush API', timestamp: new Date().toISOString() } });
});

// ??$$$ Global error handler (must be after routes)
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 FoodRush API running on port ${PORT}`));

// ??$$$ Export app for testing
module.exports = app;