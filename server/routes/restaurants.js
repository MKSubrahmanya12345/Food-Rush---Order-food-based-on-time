// FoodRush — routes/restaurants.js
const router     = require('express').Router();
const controller = require('../controllers/restaurantController');
const verifyToken = require('../middleware/auth');

// ??$$$ Restaurant routes
router.get('/nearby',   controller.getNearbyRestaurants);  // public — nearby search
router.get('/',         controller.getAllRestaurants);       // public — list all open
router.get('/:id',      controller.getRestaurant);          // public — get one with menu
router.post('/',        verifyToken, controller.createRestaurant);   // protected
router.put('/:id',      verifyToken, controller.updateRestaurant);   // protected
router.delete('/:id',   verifyToken, controller.deleteRestaurant);   // protected

module.exports = router;
