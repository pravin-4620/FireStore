const express = require('express');
const { 
  getSellerReturns, 
  updateReturnStatus, 
  getReturnStats 
} = require('../controllers/sellerReturnsController');
const { protectSeller } = require('../middleware/protectSeller');

const router = express.Router();

// Protected routes
router.get('/', protectSeller, getSellerReturns);
router.get('/stats', protectSeller, getReturnStats);
router.put('/:returnId', protectSeller, updateReturnStatus);

module.exports = router;
