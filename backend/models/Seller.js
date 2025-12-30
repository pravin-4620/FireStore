const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const sellerSchema = new mongoose.Schema({
  // Store information
  storeName: {
    type: String,
    required: true,
    unique: true
  },
  storeDescription: String,
  storeLogo: String,
  storeBanner: String,

  // Account information
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    match: /.+\@.+\..+/
  },
  password: {
    type: String,
    required: true,
    minlength: 6,
    select: false
  },
  firstName: String,
  lastName: String,
  phone: String,

  // Business details
  businessType: {
    type: String,
    enum: ['individual', 'partnership', 'pvt_ltd', 'llp', 'other'],
    default: 'individual'
  },
  gstNumber: String,
  panNumber: String,
  businessRegistrationNumber: String,

  // Bank details
  bankDetails: {
    accountHolderName: String,
    accountNumber: String,
    ifscCode: String,
    bankName: String,
    accountType: {
      type: String,
      enum: ['savings', 'current'],
      default: 'savings'
    }
  },

  // Address
  address: {
    street: String,
    city: String,
    state: String,
    pincode: String,
    country: String
  },

  // Store metrics
  totalProducts: {
    type: Number,
    default: 0
  },
  totalOrders: {
    type: Number,
    default: 0
  },
  totalEarnings: {
    type: Number,
    default: 0
  },
  averageRating: {
    type: Number,
    default: 0
  },
  totalReviews: {
    type: Number,
    default: 0
  },

  // Verification & Status
  isVerified: {
    type: Boolean,
    default: false
  },
  verificationDocuments: [String],
  accountStatus: {
    type: String,
    enum: ['active', 'suspended', 'rejected', 'pending'],
    default: 'pending'
  },
  suspensionReason: String,

  // Commission & Payouts
  commissionRate: {
    type: Number,
    default: 10 // 10% commission
  },
  pendingSettlement: {
    type: Number,
    default: 0
  },
  settledAmount: {
    type: Number,
    default: 0
  },
  lastPayoutDate: Date,

  // Preferences
  notificationPreferences: {
    newOrders: { type: Boolean, default: true },
    lowStock: { type: Boolean, default: true },
    returnRequests: { type: Boolean, default: true },
    paymentSettlement: { type: Boolean, default: true }
  },

  // Login tracking for OTP
  loginAttempts: {
    count: { type: Number, default: 0 },
    requireOTP: { type: Boolean, default: false },
    lastAttempt: { type: Date, default: null }
  },

  // Timestamps
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Hash password before saving
sellerSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Method to compare passwords
sellerSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Method to get public profile (without sensitive data)
sellerSchema.methods.getPublicProfile = function() {
  const seller = this.toObject();
  delete seller.password;
  delete seller.bankDetails;
  delete seller.businessRegistrationNumber;
  delete seller.panNumber;
  return seller;
};

module.exports = mongoose.model('Seller', sellerSchema);
