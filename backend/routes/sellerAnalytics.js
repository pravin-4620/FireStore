const express = require('express');
const { getAnalytics } = require('../controllers/sellerAnalyticsController');
const { protectSeller } = require('../middleware/protectSeller');

const router = express.Router();

// Protected routes
router.get('/', protectSeller, getAnalytics);

module.exports = router;
