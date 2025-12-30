const express = require('express');
const router = express.Router();
const { auth, authorize, requirePhoneVerification } = require('../middleware/auth');
const orderController = require('../controllers/orderController');

// Customer routes - require phone verification
router.get('/my-orders', auth, requirePhoneVerification, orderController.getMyOrders);
router.get('/:id', auth, requirePhoneVerification, orderController.getOrderById);
router.post('/', auth, requirePhoneVerification, orderController.createOrder);
router.put('/:id/cancel', auth, requirePhoneVerification, orderController.cancelOrder);
router.post('/:id/cancel-request', auth, requirePhoneVerification, orderController.requestCancel);
router.post('/:id/return-request', auth, requirePhoneVerification, orderController.requestReturn);

// Seller routes
router.get('/seller/orders', auth, authorize('seller'), orderController.getSellerOrders);
router.put('/:id/status', auth, authorize('seller', 'admin'), orderController.updateOrderStatus);

// Admin routes
router.get('/admin/all', auth, authorize('admin'), orderController.getAllOrders);

module.exports = router;
