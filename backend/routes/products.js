const express = require('express');
const router = express.Router();
const { auth, authorize, requirePhoneVerification } = require('../middleware/auth');
const productController = require('../controllers/productController');

// Public routes
router.get('/', productController.getProducts);
router.get('/categories', productController.getCategories);
router.get('/:id', productController.getProductById);

// Protected routes - Seller only
router.post('/', auth, authorize('seller', 'admin'), productController.createProduct);
router.put('/:id', auth, authorize('seller', 'admin'), productController.updateProduct);
router.delete('/:id', auth, authorize('seller', 'admin'), productController.deleteProduct);

// Review routes - require phone verification for customers
router.post('/:id/reviews', auth, requirePhoneVerification, productController.addReview);

module.exports = router;
