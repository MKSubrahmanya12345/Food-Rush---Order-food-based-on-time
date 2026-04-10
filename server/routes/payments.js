// FoodRush — routes/payments.js
const router     = require('express').Router();
const controller = require('../controllers/paymentController');
const verifyToken = require('../middleware/auth');

// ??$$$ Payment routes — all protected
router.get('/order/:orderId',  verifyToken, controller.getPaymentByOrder);
router.get('/:id',             verifyToken, controller.getPayment);
router.put('/:id/status',     verifyToken, controller.updatePaymentStatus);
router.post('/:id/refund',    verifyToken, controller.refundPayment);

module.exports = router;
