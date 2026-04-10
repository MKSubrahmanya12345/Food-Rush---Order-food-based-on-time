// FoodRush — routes/orders.js
const router     = require('express').Router();
const controller = require('../controllers/orderController');
const verifyToken = require('../middleware/auth');

// ??$$$ Order routes — all protected
router.get('/active',       verifyToken, controller.getActiveOrders);
router.post('/',            verifyToken, controller.placeOrder);
router.get('/:id',          verifyToken, controller.getOrder);
router.put('/:id/status',   verifyToken, controller.updateOrderStatus);
router.put('/:id/cancel',   verifyToken, controller.cancelOrder);

module.exports = router;
