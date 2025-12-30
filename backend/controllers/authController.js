const User = require('../models/User');
const OTP = require('../models/OTP');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { validationResult } = require('express-validator');
const { generateOTP } = require('../utils/otpGenerator');
const { sendOTPEmail, sendWelcomeEmail } = require('../utils/emailService');
const { sendSMSOTP } = require('../utils/smsService');

// Generate JWT Token
const generateToken = (userId, role) => {
  return jwt.sign(
    { userId, role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRE || '7d' }
  );
};

// @desc    Register new user (Step 1: Send OTP)
exports.register = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        success: false, 
        errors: errors.array() 
      });
    }

    const { name, email, password, phone, role } = req.body;

    // Check if user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ 
        success: false, 
        message: 'User already exists with this email' 
      });
    }

    // Generate OTP
    const otp = generateOTP();
    
    // Hash password before storing
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    
    // Save OTP to database with registration data
    await OTP.create({
      email,
      otp,
      purpose: 'registration',
      registrationData: {
        name,
        password: hashedPassword,
        phone,
        role: role || 'customer'
      },
      expiresAt: new Date(Date.now() + 10 * 60 * 1000) // 10 minutes
    });

    // Send OTP via email
    try {
      const emailResult = await sendOTPEmail(email, otp, 'registration');
      
      res.status(200).json({
        success: true,
        message: 'OTP sent to your email. Please verify to complete registration.',
        email,
        previewUrl: emailResult.previewUrl, // For testing (remove in production)
        requireOTP: true,
        otpSent: true
      });
    } catch (emailError) {
      return res.status(500).json({
        success: false,
        message: 'Failed to send OTP email. Please try again.'
      });
    }
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};

// @desc    Verify OTP and complete registration (Step 2)
exports.verifyRegistrationOTP = async (req, res) => {
  try {
    const { email, otp, name, password, phone, role } = req.body;

    // Find valid OTP
    const otpRecord = await OTP.findOne({
      email,
      otp,
      purpose: 'registration',
      verified: false,
      expiresAt: { $gt: new Date() }
    });

    if (!otpRecord) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired OTP'
      });
    }

    // Mark OTP as verified
    otpRecord.verified = true;
    await otpRecord.save();

    // Create user
    const user = await User.create({
      name,
      email,
      password,
      phone,
      role: role || 'customer',
      emailVerified: true
    });

    // If seller, initialize seller info
    if (role === 'seller') {
      user.sellerInfo = {
        isApproved: false
      };
      await user.save();
    }

    // Send welcome email (async, no need to wait)
    sendWelcomeEmail(email, name).catch(err => console.error('Welcome email error:', err));

    const token = generateToken(user._id, user.role);

    res.status(201).json({
      success: true,
      message: 'Registration completed successfully',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        emailVerified: user.emailVerified
      }
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};

// @desc    Login user
exports.login = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        success: false, 
        errors: errors.array() 
      });
    }

    const { email, password } = req.body;

    // Check if user exists
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid credentials' 
      });
    }

    // Check if user is active
    if (!user.isActive) {
      return res.status(403).json({ 
        success: false, 
        message: 'Your account has been suspended. Please contact support.' 
      });
    }

    // Check password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid credentials' 
      });
    }

    // Check if seller is approved
    if (user.role === 'seller' && !user.sellerInfo?.isApproved) {
      return res.status(403).json({ 
        success: false, 
        message: 'Your seller account is pending approval' 
      });
    }

    // Track login attempts and check if OTP is required
    if (!user.loginAttempts) {
      user.loginAttempts = { count: 0, requireOTP: false };
    }

    // Increment login count
    user.loginAttempts.count += 1;
    user.loginAttempts.lastAttempt = new Date();

    // After 3 logins, require OTP verification
    if (user.loginAttempts.count >= 3 && !user.loginAttempts.requireOTP) {
      user.loginAttempts.requireOTP = true;
    }

    await user.save();

    // If OTP is required (after 3 logins), send OTP
    if (user.loginAttempts.requireOTP) {
      // Generate and send OTP
      const otp = generateOTP();
      
      await OTP.create({
        email: user.email,
        otp,
        purpose: 'login_verification',
        expiresAt: new Date(Date.now() + 10 * 60 * 1000) // 10 minutes
      });

      try {
        const emailResult = await sendOTPEmail(user.email, otp, 'login_verification');
        
        return res.status(200).json({
          success: true,
          message: 'OTP sent to your email for verification',
          requireOTP: true,
          otpSent: true,
          email: user.email,
          previewUrl: emailResult.previewUrl // For testing (remove in production)
        });
      } catch (emailError) {
        return res.status(500).json({
          success: false,
          message: 'Failed to send OTP. Please try again.'
        });
      }
    }

    // Normal login (no OTP required)
    const token = generateToken(user._id, user.role);

    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        loginCount: user.loginAttempts.count
      }
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};

// @desc    Verify OTP for login
exports.verifyLoginOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;

    // Find valid OTP
    const otpRecord = await OTP.findOne({
      email,
      otp,
      purpose: 'login_verification',
      verified: false,
      expiresAt: { $gt: new Date() }
    });

    if (!otpRecord) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired OTP'
      });
    }

    // Mark OTP as verified
    otpRecord.verified = true;
    await otpRecord.save();

    // Get user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Reset login attempts after successful OTP verification
    user.loginAttempts.count = 0;
    user.loginAttempts.requireOTP = false;
    await user.save();

    const token = generateToken(user._id, user.role);

    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone
      }
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};

// @desc    Get current user
exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select('-password');
    
    if (!user) {
      return res.status(404).json({ 
        success: false, 
        message: 'User not found' 
      });
    }

    res.json({
      success: true,
      user
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};

// @desc    Update user profile
exports.updateProfile = async (req, res) => {
  try {
    const { name, phone, sellerInfo } = req.body;
    
    const user = await User.findById(req.user.userId);
    
    if (!user) {
      return res.status(404).json({ 
        success: false, 
        message: 'User not found' 
      });
    }

    if (name) user.name = name;
    if (phone) user.phone = phone;
    
    // Update seller info if user is a seller
    if (req.user.role === 'seller' && sellerInfo) {
      user.sellerInfo = {
        ...user.sellerInfo,
        ...sellerInfo
      };
    }

    await user.save();

    res.json({
      success: true,
      message: 'Profile updated successfully',
      user
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};

// @desc    Change password
exports.changePassword = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        success: false, 
        errors: errors.array() 
      });
    }

    const { currentPassword, newPassword } = req.body;
    
    const user = await User.findById(req.user.userId).select('+password');
    
    if (!user) {
      return res.status(404).json({ 
        success: false, 
        message: 'User not found' 
      });
    }

    // Verify current password
    const isPasswordValid = await user.comparePassword(currentPassword);
    if (!isPasswordValid) {
      return res.status(401).json({ 
        success: false, 
        message: 'Current password is incorrect' 
      });
    }

    user.password = newPassword;
    await user.save();

    res.json({
      success: true,
      message: 'Password changed successfully'
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};

// @desc    Send OTP for password reset (customer)
exports.sendPasswordResetOTP = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, message: 'Email is required' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const otp = generateOTP();
    await OTP.create({
      email,
      otp,
      purpose: 'password_reset',
      expiresAt: new Date(Date.now() + 10 * 60 * 1000)
    });

    await sendOTPEmail(email, otp, 'password_reset');

    res.json({ success: true, message: 'OTP sent to your email', requireOTP: true, otpSent: true });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Reset password using OTP (customer)
exports.resetPasswordWithOTP = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;

    if (!email || !otp || !newPassword) {
      return res.status(400).json({ success: false, message: 'Email, OTP, and new password are required' });
    }

    const otpRecord = await OTP.findOne({
      email,
      otp,
      purpose: 'password_reset',
      verified: false,
      expiresAt: { $gt: new Date() }
    }).sort({ createdAt: -1 });

    if (!otpRecord) {
      return res.status(400).json({ success: false, message: 'Invalid or expired OTP' });
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    otpRecord.verified = true;
    await otpRecord.save();

    user.password = newPassword;
    user.loginAttempts = { count: 0, requireOTP: false, lastAttempt: new Date() };
    await user.save();

    res.json({ success: true, message: 'Password reset successful' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Add address
exports.addAddress = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    
    if (!user) {
      return res.status(404).json({ 
        success: false, 
        message: 'User not found' 
      });
    }

    const address = req.body;
    
    // If this is the first address or marked as default, set it as default
    if (user.addresses.length === 0 || address.isDefault) {
      // Remove default from other addresses
      user.addresses.forEach(addr => addr.isDefault = false);
      address.isDefault = true;
    }

    user.addresses.push(address);
    await user.save();

    res.json({
      success: true,
      message: 'Address added successfully',
      addresses: user.addresses
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};

// @desc    Update address
exports.updateAddress = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    
    if (!user) {
      return res.status(404).json({ 
        success: false, 
        message: 'User not found' 
      });
    }

    const address = user.addresses.id(req.params.addressId);
    
    if (!address) {
      return res.status(404).json({ 
        success: false, 
        message: 'Address not found' 
      });
    }

    Object.assign(address, req.body);
    
    // If setting as default, remove default from others
    if (req.body.isDefault) {
      user.addresses.forEach(addr => {
        if (addr._id.toString() !== req.params.addressId) {
          addr.isDefault = false;
        }
      });
    }

    await user.save();

    res.json({
      success: true,
      message: 'Address updated successfully',
      addresses: user.addresses
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};

// @desc    Delete address
exports.deleteAddress = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    
    if (!user) {
      return res.status(404).json({ 
        success: false, 
        message: 'User not found' 
      });
    }

    user.addresses.pull(req.params.addressId);
    await user.save();

    res.json({
      success: true,
      message: 'Address deleted successfully',
      addresses: user.addresses
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};

// @desc    Unified OTP Verification
exports.verifyOTP = async (req, res) => {
  try {
    const { email, otp, purpose } = req.body;

    // Find valid OTP
    const otpRecord = await OTP.findOne({
      email,
      otp,
      purpose,
      verified: false,
      expiresAt: { $gt: new Date() }
    });

    if (!otpRecord) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired OTP. Please try again.'
      });
    }

    // Mark OTP as verified
    otpRecord.verified = true;
    await otpRecord.save();

    let user;

    // For registration, create the user now
    if (purpose === 'registration') {
      const { name, password, phone, role } = otpRecord.registrationData;
      
      user = await User.create({
        name,
        email,
        password, // Already hashed
        phone,
        role
      });
    } else {
      // For login verification, get existing user
      user = await User.findOne({ email });
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      // Reset login attempts
      user.loginAttempts.count = 0;
      user.loginAttempts.requireOTP = false;
      await user.save();
    }

    const token = generateToken(user._id, user.role);

    res.json({
      success: true,
      message: 'Verification successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone
      }
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};

// @desc    Resend OTP
exports.resendOTP = async (req, res) => {
  try {
    const { email, purpose } = req.body;

    // Check if user exists
    const user = await User.findOne({ email });
    if (!user && purpose === 'login_verification') {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Delete old OTPs for this email and purpose
    await OTP.deleteMany({ email, purpose });

    // Generate new OTP
    const otp = generateOTP();

    // Save OTP to database
    await OTP.create({
      email,
      otp,
      purpose,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000) // 10 minutes
    });

    // Send OTP via email
    try {
      const emailResult = await sendOTPEmail(email, otp, purpose);
      
      res.json({
        success: true,
        message: 'New OTP sent to your email',
        email,
        previewUrl: emailResult.previewUrl // For testing
      });
    } catch (emailError) {
      console.error('Error sending OTP email:', emailError);
      res.status(500).json({
        success: false,
        message: 'Failed to send OTP email. Please try again.'
      });
    }
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};

// @desc    Send OTP for phone verification  
exports.sendOTPForPhone = async (req, res) => {
  try {
    const { phone, userId } = req.body;

    if (!phone) {
      return res.status(400).json({
        success: false,
        message: 'Phone number is required'
      });
    }

    // Validate phone number format
    const { isValidPhoneNumber } = require('../utils/smsService');
    if (!isValidPhoneNumber(phone)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid phone number format. Please enter a 10-digit number.'
      });
    }

    // Check if phone is already verified by another user
    if (userId) {
      const existingUser = await User.findOne({ 
        phone, 
        phoneVerified: true,
        _id: { $ne: userId }
      });
      
      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: 'This phone number is already verified with another account'
        });
      }
    }

    // Generate 6-digit OTP
    const otp = generateOTP();

    // Store OTP in database (expires in 10 minutes)
    await OTP.create({
      phone,
      otp,
      purpose: 'phone_verification',
      expiresAt: new Date(Date.now() + 10 * 60 * 1000) // 10 minutes
    });

    // Send SMS OTP
    try {
      const smsResult = await sendSMSOTP(phone, otp, 'phone_verification');
      
      res.json({
        success: true,
        message: 'OTP sent to your phone number',
        phone,
        // In development only - remove in production
        otp: process.env.NODE_ENV === 'development' ? otp : undefined,
        expiresIn: 600 // seconds
      });
    } catch (smsError) {
      console.error('SMS sending error:', smsError);
      return res.status(500).json({
        success: false,
        message: 'Failed to send SMS. Please try again.'
      });
    }
  } catch (error) {
    console.error('Send phone OTP error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Verify phone OTP
exports.verifyPhoneOTP = async (req, res) => {
  try {
    const { phone, otp, userId } = req.body;

    if (!phone || !otp) {
      return res.status(400).json({
        success: false,
        message: 'Phone number and OTP are required'
      });
    }

    // Find valid OTP
    const otpRecord = await OTP.findOne({
      phone,
      otp,
      purpose: 'phone_verification',
      verified: false,
      expiresAt: { $gt: new Date() }
    });

    if (!otpRecord) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired OTP'
      });
    }

    // Mark OTP as verified
    otpRecord.verified = true;
    await otpRecord.save();

    // If userId provided, update user's phone verification status
    if (userId) {
      const user = await User.findById(userId);
      if (user) {
        user.phone = phone;
        user.phoneVerified = true;
        await user.save();
      }
    }

    res.json({
      success: true,
      message: 'Phone number verified successfully',
      phoneVerified: true
    });
  } catch (error) {
    console.error('Verify phone OTP error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
