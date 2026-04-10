// FoodRush — routes/ml.js
const router     = require('express').Router();
const controller = require('../controllers/mlController');
// const verifyToken = require('../middleware/auth'); // ??$$$ commented for demo access

// ??$$$ ML routes — no auth required for demo/presentation
router.post('/predict',        controller.predictETA);
router.post('/train',          controller.trainModel);
router.post('/generate-data',  controller.generateData);
router.post('/online-learn',   controller.onlineLearn);

module.exports = router;
