const Seller = require('../models/Seller');
const OTP = require('../models/OTP');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { generateOTP } = require('../utils/otpGenerator');
const { sendOTPEmail } = require('../utils/emailService');
const { generateSellerToken } = require('../middleware/protectSeller');

const createTempToken = (payload) =>
  jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '10m' });

// @desc    Seller Register
exports.sellerRegister = async (req, res) => {
  try {
    const { 
      storeName, 
      email, 
      password, 
      confirmPassword,
      firstName,
      lastName,
      phone,
      businessType,
      gstNumber,
      panNumber
    } = req.body;

    // Validation
    if (!storeName || !email || !password || !confirmPassword) {
      return res.status(400).json({ 
        success: false, 
        message: 'Please provide all required fields' 
      });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({ 
        success: false, 
        message: 'Passwords do not match' 
      });
    }

    // Check if seller already exists
    const normalizedEmail = email.toLowerCase().trim();
    const seller = await Seller.findOne({ 
      $or: [
        { email: normalizedEmail }, 
        { storeName: storeName.trim() }
      ] 
    });
    if (seller) {
      return res.status(400).json({ 
        success: false, 
        message: 'Store name or email already exists' 
      });
    }

    // Generate OTP and store pending registration data
    const otp = generateOTP();
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    console.log('[Seller Register] Creating OTP for:', email);

    const otpRecord = await OTP.create({
      email: email.toLowerCase(),
      otp,
      purpose: 'seller_registration',
      registrationData: {
        storeName,
        email: email.toLowerCase(),
        password: hashedPassword,
        firstName,
        lastName,
        phone,
        businessType,
        gstNumber,
        panNumber,
        accountStatus: 'pending'
      },
      expiresAt: new Date(Date.now() + 10 * 60 * 1000)
    });

    console.log('[Seller Register] OTP created:', otpRecord._id);

    try {
      await sendOTPEmail(email, otp, 'registration');
      console.log('[Seller Register] OTP email sent successfully');
    } catch (emailError) {
      console.error('Seller OTP email error:', emailError);
      return res.status(500).json({
        success: false,
        message: 'Failed to send OTP email. Please try again.'
      });
    }

    const tempToken = createTempToken({
      email: email.toLowerCase(),
      purpose: 'seller_registration',
      otpId: otpRecord._id
    });

    console.log('[Seller Register] Registration initiated successfully');

    res.status(200).json({
      success: true,
      message: 'OTP sent to your email. Please verify to complete registration.',
      email: email.toLowerCase(),
      requireOTP: true,
      otpSent: true,
      tempToken
    });
  } catch (error) {
    console.error('Seller registration error:', error);
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};

// @desc    Seller Login
exports.sellerLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate
    if (!email || !password) {
      return res.status(400).json({ 
        success: false, 
        message: 'Please provide email and password' 
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    // Check for seller
    const seller = await Seller.findOne({ email: normalizedEmail }).select('+password');
    if (!seller) {
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid credentials' 
      });
    }

    // Check password
    const isMatch = await seller.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid credentials' 
      });
    }

    // Check account status
    if (seller.accountStatus === 'suspended') {
      return res.status(403).json({ 
        success: false, 
        message: `Your account has been suspended. Reason: ${seller.suspensionReason}` 
      });
    }

    if (seller.accountStatus === 'rejected') {
      return res.status(403).json({ 
        success: false, 
        message: 'Your application has been rejected. Please contact support.' 
      });
    }

    // Track login attempts
    if (!seller.loginAttempts) {
      seller.loginAttempts = { count: 0, requireOTP: false };
    }

    seller.loginAttempts.count += 1;
    seller.loginAttempts.lastAttempt = new Date();

    // After 3 logins, require OTP
    if (seller.loginAttempts.count >= 3) {
      seller.loginAttempts.requireOTP = true;
    }

    await seller.save();

    if (seller.loginAttempts.requireOTP) {
      const otp = generateOTP();

      await OTP.create({
        email: seller.email.toLowerCase(),
        otp,
        purpose: 'seller_login_verification',
        expiresAt: new Date(Date.now() + 10 * 60 * 1000)
      });

      try {
        await sendOTPEmail(seller.email, otp, 'login_verification');
      } catch (emailError) {
        console.error('Seller login OTP email error:', emailError);
        return res.status(500).json({
          success: false,
          message: 'Failed to send OTP. Please try again.'
        });
      }

      const tempToken = createTempToken({
        email: seller.email.toLowerCase(),
        purpose: 'seller_login_verification'
      });

      return res.status(200).json({
        success: true,
        message: 'OTP sent to your email for verification',
        requireOTP: true,
        otpSent: true,
        email: seller.email.toLowerCase(),
        tempToken
      });
    }

    const token = generateSellerToken(seller._id);

    res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      seller: seller.getPublicProfile(),
      accountStatus: seller.accountStatus
    });
  } catch (error) {
    console.error('Seller login error:', error);
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};

// @desc    Verify OTP for seller registration/login
exports.verifySellerOTP = async (req, res) => {
  try {
    const { email, otp, purpose = 'seller_registration', tempToken } = req.body;

    console.log('[Seller OTP Verify] Request:', { email, otp: otp?.substring(0, 2) + '****', purpose, hasToken: !!tempToken });

    if (!email || !otp) {
      return res.status(400).json({
        success: false,
        message: 'Email and OTP are required'
      });
    }

    // Validate temp token if provided
    if (tempToken) {
      try {
        const decoded = jwt.verify(tempToken, process.env.JWT_SECRET);
        if (decoded.email !== email || decoded.purpose !== purpose) {
          console.log('[Seller OTP Verify] Token mismatch:', { 
            decodedEmail: decoded.email, 
            providedEmail: email,
            decodedPurpose: decoded.purpose,
            providedPurpose: purpose
          });
          return res.status(400).json({
            success: false,
            message: 'Invalid or expired OTP token'
          });
        }
      } catch (err) {
        console.log('[Seller OTP Verify] Token verification failed:', err.message);
        return res.status(400).json({
          success: false,
          message: 'Invalid or expired OTP token'
        });
      }
    }

    // Find the most recent matching OTP
    const otpRecord = await OTP.findOne({
      email: email.toLowerCase(),
      otp,
      purpose,
      verified: false,
      expiresAt: { $gt: new Date() }
    }).sort({ createdAt: -1 });

    console.log('[Seller OTP Verify] OTP Record found:', !!otpRecord);

    if (!otpRecord) {
      // Log for debugging
      const anyOTP = await OTP.findOne({ 
        email: email.toLowerCase() 
      }).sort({ createdAt: -1 });
      
      if (anyOTP) {
        console.log('[Seller OTP Verify] Found OTP but not matching:', {
          purpose: anyOTP.purpose,
          verified: anyOTP.verified,
          expired: anyOTP.expiresAt < new Date(),
          otpMatch: anyOTP.otp === otp
        });
      }
      
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired OTP. Please request a new one.'
      });
    }

    otpRecord.verified = true;
    await otpRecord.save();

    console.log('[Seller OTP Verify] OTP verified successfully');

    if (purpose === 'seller_registration') {
      // Prevent duplicate accounts
      const existingSeller = await Seller.findOne({ email });
      if (existingSeller) {
        return res.status(400).json({
          success: false,
          message: 'Seller already registered with this email'
        });
      }

      const seller = await Seller.create({
        ...otpRecord.registrationData,
        isVerified: true
      });

      const token = generateSellerToken(seller._id);

      return res.status(201).json({
        success: true,
        message: 'Seller registered successfully. Please wait for admin verification.',
        token,
        seller: seller.getPublicProfile()
      });
    }

    // Login verification fallback
    const seller = await Seller.findOne({ email });
    if (!seller) {
      return res.status(404).json({
        success: false,
        message: 'Seller not found'
      });
    }

    // Reset login attempts after successful OTP verification
    seller.loginAttempts = { count: 0, requireOTP: false, lastAttempt: new Date() };
    await seller.save();

    const token = generateSellerToken(seller._id);

    return res.status(200).json({
      success: true,
      message: 'OTP verified successfully',
      token,
      seller: seller.getPublicProfile()
    });
  } catch (error) {
    console.error('Seller OTP verification error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Resend OTP for seller flows
exports.resendSellerOTP = async (req, res) => {
  try {
    const { email, purpose = 'seller_registration', tempToken } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Email is required'
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    console.log('[Resend OTP] Request:', { email: normalizedEmail, purpose });

    if (tempToken) {
      try {
        const decoded = jwt.verify(tempToken, process.env.JWT_SECRET);
        if (decoded.email.toLowerCase() !== normalizedEmail || decoded.purpose !== purpose) {
          console.log('[Resend OTP] Token mismatch');
          return res.status(400).json({
            success: false,
            message: 'Invalid or expired OTP token'
          });
        }
      } catch (err) {
        console.log('[Resend OTP] Token verification failed:', err.message);
        return res.status(400).json({
          success: false,
          message: 'Invalid or expired OTP token'
        });
      }
    }

    // Find latest OTP to reuse registration payload
    const latestOtp = await OTP.findOne({ email: normalizedEmail, purpose })
      .sort({ createdAt: -1 });

    if (purpose === 'seller_registration' && !latestOtp?.registrationData) {
      return res.status(400).json({
        success: false,
        message: 'No pending registration found for this email'
      });
    }

    const otp = generateOTP();
    const otpRecord = await OTP.create({
      email: normalizedEmail,
      otp,
      purpose,
      registrationData: latestOtp?.registrationData,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000)
    });

    console.log('[Resend OTP] OTP created:', otpRecord._id);

    try {
      await sendOTPEmail(email, otp, purpose === 'seller_registration' ? 'registration' : 'login_verification');
    } catch (emailError) {
      console.error('Seller resend OTP email error:', emailError);
      return res.status(500).json({
        success: false,
        message: 'Failed to send OTP email. Please try again.'
      });
    }

    const newTempToken = createTempToken({
      email,
      purpose,
      otpId: otpRecord._id
    });

    return res.status(200).json({
      success: true,
      message: 'OTP sent to your email.',
      email,
      requireOTP: true,
      otpSent: true,
      tempToken: newTempToken
    });
  } catch (error) {
    console.error('Seller resend OTP error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Send OTP for seller password reset
exports.sendSellerPasswordResetOTP = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, message: 'Email is required' });
    }

    const seller = await Seller.findOne({ email });
    if (!seller) {
      return res.status(404).json({ success: false, message: 'Seller not found' });
    }

    const otp = generateOTP();
    await OTP.create({
      email,
      otp,
      purpose: 'seller_password_reset',
      expiresAt: new Date(Date.now() + 10 * 60 * 1000)
    });

    await sendOTPEmail(email, otp, 'seller_password_reset');

    res.json({ success: true, message: 'OTP sent to your email', requireOTP: true, otpSent: true });
  } catch (error) {
    console.error('Seller password reset OTP error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Reset seller password with OTP
exports.resetSellerPasswordWithOTP = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;

    if (!email || !otp || !newPassword) {
      return res.status(400).json({ success: false, message: 'Email, OTP, and new password are required' });
    }

    const otpRecord = await OTP.findOne({
      email,
      otp,
      purpose: 'seller_password_reset',
      verified: false,
      expiresAt: { $gt: new Date() }
    }).sort({ createdAt: -1 });

    if (!otpRecord) {
      return res.status(400).json({ success: false, message: 'Invalid or expired OTP' });
    }

    const seller = await Seller.findOne({ email }).select('+password');
    if (!seller) {
      return res.status(404).json({ success: false, message: 'Seller not found' });
    }

    otpRecord.verified = true;
    await otpRecord.save();

    seller.password = newPassword;
    seller.loginAttempts = { count: 0, requireOTP: false, lastAttempt: new Date() };
    await seller.save();

    res.json({ success: true, message: 'Password reset successful' });
  } catch (error) {
    console.error('Seller password reset error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get Seller Profile
exports.getSellerProfile = async (req, res) => {
  try {
    const seller = await Seller.findById(req.seller.sellerId);
    
    if (!seller) {
      return res.status(404).json({ 
        success: false, 
        message: 'Seller not found' 
      });
    }

    res.status(200).json({
      success: true,
      seller: seller.getPublicProfile()
    });
  } catch (error) {
    console.error('Error fetching seller profile:', error);
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};

// @desc    Update Seller Profile
exports.updateSellerProfile = async (req, res) => {
  try {
    const { 
      storeName, 
      storeDescription,
      firstName,
      lastName,
      phone,
      address,
      businessType,
      gstNumber,
      panNumber
    } = req.body;

    let seller = await Seller.findById(req.seller.sellerId);
    if (!seller) {
      return res.status(404).json({ 
        success: false, 
        message: 'Seller not found' 
      });
    }

    // Update fields
    if (storeName) seller.storeName = storeName;
    if (storeDescription) seller.storeDescription = storeDescription;
    if (firstName) seller.firstName = firstName;
    if (lastName) seller.lastName = lastName;
    if (phone) seller.phone = phone;
    if (address) seller.address = { ...seller.address, ...address };
    if (businessType) seller.businessType = businessType;
    if (gstNumber) seller.gstNumber = gstNumber;
    if (panNumber) seller.panNumber = panNumber;

    await seller.save();

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      seller: seller.getPublicProfile()
    });
  } catch (error) {
    console.error('Error updating seller profile:', error);
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};

// @desc    Update Bank Details
exports.updateBankDetails = async (req, res) => {
  try {
    const { bankDetails } = req.body;

    let seller = await Seller.findById(req.seller.sellerId);
    if (!seller) {
      return res.status(404).json({ 
        success: false, 
        message: 'Seller not found' 
      });
    }

    seller.bankDetails = { ...seller.bankDetails, ...bankDetails };
    await seller.save();

    res.status(200).json({
      success: true,
      message: 'Bank details updated successfully'
    });
  } catch (error) {
    console.error('Error updating bank details:', error);
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};

// @desc    Change Password
exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;

    if (!currentPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({ 
        success: false, 
        message: 'Please provide all password fields' 
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({ 
        success: false, 
        message: 'New passwords do not match' 
      });
    }

    const seller = await Seller.findById(req.seller.sellerId).select('+password');
    if (!seller) {
      return res.status(404).json({ 
        success: false, 
        message: 'Seller not found' 
      });
    }

    // Verify current password
    const isMatch = await seller.matchPassword(currentPassword);
    if (!isMatch) {
      return res.status(401).json({ 
        success: false, 
        message: 'Current password is incorrect' 
      });
    }

    seller.password = newPassword;
    await seller.save();

    res.status(200).json({
      success: true,
      message: 'Password changed successfully'
    });
  } catch (error) {
    console.error('Error changing password:', error);
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};
