const express = require('express');
const router = express.Router();
const { protectSeller } = require('../middleware/protectSeller');
const upload = require('../middleware/upload');
const {
  getSellerProducts,
  addProduct,
  updateProduct,
  deleteProduct,
  getProductDetails,
  getLowStockProducts
} = require('../controllers/sellerProductsController');

// All routes are protected
router.use(protectSeller);

router.get('/', getSellerProducts);
router.post('/add', upload.single('image'), addProduct);
router.get('/low-stock', getLowStockProducts);
router.get('/:productId', getProductDetails);
router.put('/:productId', upload.single('image'), updateProduct);
router.delete('/:productId', deleteProduct);

module.exports = router;
