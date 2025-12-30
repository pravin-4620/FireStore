const mongoose = require('mongoose');

const otpSchema = new mongoose.Schema({
  email: {
    type: String,
    lowercase: true,
    sparse: true
  },
  phone: {
    type: String,
    sparse: true
  },
  otp: {
    type: String,
    required: true
  },
  purpose: {
    type: String,
    enum: [
      'registration',
      'login_verification',
      'seller_registration',
      'seller_login_verification',
      'password_reset',
      'seller_password_reset',
      'phone_verification'
    ],
    required: true
  },
  verified: {
    type: Boolean,
    default: false
  },
  // Store temporary registration data (supports customer and seller payloads)
  registrationData: mongoose.Schema.Types.Mixed,
  expiresAt: {
    type: Date,
    required: true,
    default: () => new Date(Date.now() + 10 * 60 * 1000) // 10 minutes
  }
}, {
  timestamps: true
});

// Index for automatic deletion of expired OTPs
otpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

// Index for faster queries
otpSchema.index({ email: 1, purpose: 1 });
otpSchema.index({ phone: 1, purpose: 1 });

module.exports = mongoose.model('OTP', otpSchema);
