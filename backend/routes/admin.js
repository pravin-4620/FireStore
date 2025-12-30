const express = require('express');
const router = express.Router();
const { auth, authorize } = require('../middleware/auth');
const adminController = require('../controllers/adminController');

// All admin routes require authentication and admin role
router.use(auth);
router.use(authorize('admin'));

router.get('/dashboard', adminController.getDashboard);
router.get('/users', adminController.getUsers);
router.put('/users/:userId/status', adminController.updateUserStatus);
router.get('/sellers/pending', adminController.getPendingSellers);
router.put('/sellers/:sellerId/approve', adminController.approveSeller);
router.get('/orders', adminController.getAllOrders);
router.get('/reports/sales', adminController.getSalesReport);

module.exports = router;
