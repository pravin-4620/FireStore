const express = require('express');
const router = express.Router();
const {
  sellerRegister,
  sellerLogin,
  getSellerProfile,
  updateSellerProfile,
  updateBankDetails,
  changePassword,
  verifySellerOTP,
  resendSellerOTP,
  sendSellerPasswordResetOTP,
  resetSellerPasswordWithOTP
} = require('../controllers/sellerAuthController');
const { protectSeller } = require('../middleware/protectSeller');

// Public routes
router.post('/register', sellerRegister);
router.post('/login', sellerLogin);
router.post('/verify-otp', verifySellerOTP);
router.post('/resend-otp', resendSellerOTP);
router.post('/password-reset/send-otp', sendSellerPasswordResetOTP);
router.post('/password-reset/verify', resetSellerPasswordWithOTP);

// Protected routes
router.get('/profile', protectSeller, getSellerProfile);
router.put('/profile', protectSeller, updateSellerProfile);
router.put('/bank-details', protectSeller, updateBankDetails);
router.put('/change-password', protectSeller, changePassword);

module.exports = router;
