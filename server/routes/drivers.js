// FoodRush — routes/drivers.js
const router     = require('express').Router();
const controller = require('../controllers/driverController');
const verifyToken = require('../middleware/auth');

// ??$$$ Driver routes
router.get('/available',       controller.getAvailableDrivers);     // public — for assignment
router.get('/',                verifyToken, controller.getAllDrivers);
router.get('/:id',             verifyToken, controller.getDriver);
router.put('/:id/location',    verifyToken, controller.updateLocation);
router.put('/:id/status',      verifyToken, controller.updateStatus);
router.get('/:id/deliveries',  verifyToken, controller.getDriverDeliveries);

module.exports = router;
