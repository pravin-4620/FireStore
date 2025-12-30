const express = require('express');
const router = express.Router();
const { auth, authorize } = require('../middleware/auth');
const sellerController = require('../controllers/sellerController');

// All seller routes require authentication and seller role
router.use(auth);
router.use(authorize('seller'));

router.get('/dashboard', sellerController.getDashboard);
router.get('/products', sellerController.getSellerProducts);
router.get('/orders', sellerController.getSellerOrders);
router.get('/sales-report', sellerController.getSalesReport);

module.exports = router;
