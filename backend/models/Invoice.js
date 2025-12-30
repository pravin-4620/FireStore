const mongoose = require('mongoose');

const invoiceSchema = new mongoose.Schema({
  invoiceNumber: {
    type: String,
    unique: true
  },
  order: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order',
    required: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  billingDetails: {
    name: String,
    email: String,
    phone: String,
    address: String
  },
  items: [{
    productName: String,
    quantity: Number,
    unitPrice: Number,
    gstRate: {
      type: Number,
      default: 18
    },
    gstAmount: Number,
    totalPrice: Number,
    seller: {
      businessName: String,
      gstNumber: String
    }
  }],
  pricing: {
    subtotal: Number,
    totalGST: Number,
    cgst: Number,
    sgst: Number,
    discount: Number,
    shippingCharges: Number,
    grandTotal: Number
  },
  pdfUrl: String,
  issuedDate: {
    type: Date,
    default: Date.now
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Generate unique invoice number
invoiceSchema.pre('save', async function(next) {
  if (!this.invoiceNumber) {
    const year = new Date().getFullYear();
    const month = String(new Date().getMonth() + 1).padStart(2, '0');
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    this.invoiceNumber = `INV-${year}${month}-${random}`;
  }
  next();
});

module.exports = mongoose.model('Invoice', invoiceSchema);
