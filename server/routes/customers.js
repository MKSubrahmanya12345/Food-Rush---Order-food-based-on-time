// FoodRush — routes/customers.js

// ??$$$ OLD CODE (commented out — previous version)
// const router     = require('express').Router();
// const controller = require('../controllers/customerController');
//
// router.get('/',      controller.getAllCustomers);
// router.get('/:id',   controller.getCustomer);
// router.post('/',     controller.createCustomer);
// router.put('/:id',   controller.updateCustomer);
// router.delete('/:id',controller.deleteCustomer);
//
// module.exports = router;

// ??$$$ NEW CODE — updated routes with order history endpoint
const router     = require('express').Router();
const controller = require('../controllers/customerController');
const verifyToken = require('../middleware/auth');

router.get('/',             verifyToken, controller.getAllCustomers);
router.get('/:id',          verifyToken, controller.getCustomer);
router.put('/:id',          verifyToken, controller.updateCustomer);
router.delete('/:id',       verifyToken, controller.deleteCustomer);
router.get('/:id/orders',   verifyToken, controller.getCustomerOrders);

module.exports = router;