const express = require('express');
const router = express.Router();
const { protectSeller } = require('../middleware/protectSeller');
const {
  getSellerOrders,
  getOrderDetails,
  updateOrderStatus,
  updateOrderAcceptance,
  getOrderStats
} = require('../controllers/sellerOrdersController');

// All routes are protected
router.use(protectSeller);

router.get('/', getSellerOrders);
router.get('/stats', getOrderStats);
router.get('/:orderId', getOrderDetails);
router.put('/:orderId/status', updateOrderStatus);
router.put('/:orderId/accept', updateOrderAcceptance);
router.put('/:orderId/cancel-response', updateOrderStatus); // For cancel request approval/rejection
router.put('/:orderId/return-status', updateOrderStatus); // For return processing

module.exports = router;
