const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const authController = require('../controllers/authController');
const { auth } = require('../middleware/auth');

// @route   POST /api/auth/register
// @desc    Register a new user (sends OTP)
// @access  Public
router.post('/register', [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Please provide a valid email'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('phone').notEmpty().withMessage('Phone number is required'),
  body('role').optional().isIn(['customer', 'seller']).withMessage('Invalid role')
], authController.register);

// OTP routes for phone verification
router.post('/send-phone-otp', [
  body('phone').notEmpty().withMessage('Phone number is required'),
  body('userId').optional()
], authController.sendOTPForPhone);

router.post('/verify-phone-otp', [
  body('phone').notEmpty().withMessage('Phone number is required'),
  body('otp').isLength({ min: 6, max: 6 }).withMessage('OTP must be 6 digits'),
  body('userId').optional()
], authController.verifyPhoneOTP);

// Legacy OTP route (kept for backward compatibility)
router.post('/send-otp', authController.sendOTPForPhone);
router.post('/verify-otp', authController.verifyOTP);

// @route   POST /api/auth/verify-registration
// @desc    Verify OTP and complete registration
// @access  Public
router.post('/verify-registration', [
  body('email').isEmail().withMessage('Please provide a valid email'),
  body('otp').isLength({ min: 6, max: 6 }).withMessage('OTP must be 6 digits'),
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('phone').notEmpty().withMessage('Phone number is required')
], authController.verifyRegistrationOTP);

// @route   POST /api/auth/login
// @desc    Login user (may require OTP after 3 logins)
// @access  Public
router.post('/login', [
  body('email').isEmail().withMessage('Please provide a valid email'),
  body('password').notEmpty().withMessage('Password is required')
], authController.login);

// @route   POST /api/auth/verify-login
// @desc    Verify OTP for login
// @access  Public
router.post('/verify-login', [
  body('email').isEmail().withMessage('Please provide a valid email'),
  body('otp').isLength({ min: 6, max: 6 }).withMessage('OTP must be 6 digits')
], authController.verifyLoginOTP);

// @route   POST /api/auth/verify-otp
// @desc    Unified OTP verification endpoint
// @access  Public
router.post('/verify-otp', [
  body('email').isEmail().withMessage('Please provide a valid email'),
  body('otp').isLength({ min: 6, max: 6 }).withMessage('OTP must be 6 digits'),
  body('purpose').isIn(['registration', 'login_verification']).withMessage('Invalid purpose')
], authController.verifyOTP);

// @route   POST /api/auth/resend-otp
// @desc    Resend OTP
// @access  Public
router.post('/resend-otp', [
  body('email').isEmail().withMessage('Please provide a valid email'),
  body('purpose').isIn(['registration', 'login_verification']).withMessage('Invalid purpose')
], authController.resendOTP);

// @route   POST /api/auth/password-reset/send-otp
// @desc    Send OTP for password reset
// @access  Public
router.post('/password-reset/send-otp', [
  body('email').isEmail().withMessage('Please provide a valid email')
], authController.sendPasswordResetOTP);

// @route   POST /api/auth/password-reset/verify
// @desc    Reset password using OTP
// @access  Public
router.post('/password-reset/verify', [
  body('email').isEmail().withMessage('Please provide a valid email'),
  body('otp').isLength({ min: 6, max: 6 }).withMessage('OTP must be 6 digits'),
  body('newPassword').isLength({ min: 6 }).withMessage('New password must be at least 6 characters')
], authController.resetPasswordWithOTP);

// @route   GET /api/auth/me
// @desc    Get current user
// @access  Private
router.get('/me', auth, authController.getMe);

// @route   PUT /api/auth/profile
// @desc    Update user profile
// @access  Private
router.put('/profile', auth, authController.updateProfile);

// @route   PUT /api/auth/password
// @desc    Change password
// @access  Private
router.put('/password', auth, [
  body('currentPassword').notEmpty().withMessage('Current password is required'),
  body('newPassword').isLength({ min: 6 }).withMessage('New password must be at least 6 characters')
], authController.changePassword);

// @route   POST /api/auth/address
// @desc    Add address
// @access  Private
router.post('/address', auth, authController.addAddress);

// @route   PUT /api/auth/address/:addressId
// @desc    Update address
// @access  Private
router.put('/address/:addressId', auth, authController.updateAddress);

// @route   DELETE /api/auth/address/:addressId
// @desc    Delete address
// @access  Private
router.delete('/address/:addressId', auth, authController.deleteAddress);

module.exports = router;
