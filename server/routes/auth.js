// FoodRush — routes/auth.js
const router     = require('express').Router();
const controller = require('../controllers/authController');

// ??$$$ Auth routes — no JWT required (public)
router.post('/register/customer', controller.registerCustomer);
router.post('/register/driver',   controller.registerDriver);
router.post('/login/customer',    controller.loginCustomer);
router.post('/login/driver',      controller.loginDriver);

module.exports = router;
