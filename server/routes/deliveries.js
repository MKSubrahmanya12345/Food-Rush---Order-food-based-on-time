// FoodRush — routes/deliveries.js
const router     = require('express').Router();
const controller = require('../controllers/deliveryController');
const verifyToken = require('../middleware/auth');

// ??$$$ Delivery routes — all protected
router.post('/assign',       verifyToken, controller.assignDriver);
router.put('/:id/status',   verifyToken, controller.updateDeliveryStatus);
router.get('/:id',           verifyToken, controller.getDelivery);

module.exports = router;
