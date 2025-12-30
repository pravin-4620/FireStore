const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  orderId: {
    type: String,
    unique: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  items: [{
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true
    },
    name: String,
    quantity: {
      type: Number,
      required: true,
      min: 1
    },
    price: Number,
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Seller'
    }
  }],
  shippingAddress: {
    fullName: String,
    phone: String,
    street: String,
    addressLine1: String,
    addressLine2: String,
    city: String,
    state: String,
    pincode: String,
    country: String
  },
  paymentInfo: {
    razorpay_order_id: String,
    razorpay_payment_id: String,
    razorpay_signature: String,
    method: String,
    status: {
      type: String,
      enum: ['pending', 'completed', 'failed', 'refunded'],
      default: 'pending'
    }
  },
  pricing: {
    subtotal: Number,
    tax: Number,
    gst: Number,
    discount: Number,
    shippingCharges: Number,
    total: Number
  },
  orderStatus: {
    type: String,
    enum: ['ordered', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled'],
    default: 'ordered'
  },
  statusHistory: [{
    status: String,
    timestamp: {
      type: Date,
      default: Date.now
    },
    comment: String
  }],
  returnRequest: {
    requested: {
      type: Boolean,
      default: false
    },
    reason: String,
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'picked-up', 'inspected', 'refunded'],
      default: 'pending'
    },
    requestedAt: Date,
    processedAt: Date,
    pickupScheduled: Date,
    pickedUpAt: Date,
    inspectedAt: Date,
    refundedAt: Date,
    refundAmount: Number,
    sellerNotes: String
  },
  cancelRequest: {
    requested: {
      type: Boolean,
      default: false
    },
    reason: String,
    requestedAt: Date
  },
  deliveryDate: Date,
  cancelReason: String,
  invoice: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Invoice'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Generate unique order ID
orderSchema.pre('save', async function(next) {
  if (!this.orderId) {
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substring(2, 7);
    this.orderId = `ORD-${timestamp}-${random}`.toUpperCase();
  }
  next();
});

module.exports = mongoose.model('Order', orderSchema);
