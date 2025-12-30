const Razorpay = require('razorpay');
const crypto = require('crypto');
const Order = require('../models/Order');
const Transaction = require('../models/Transaction');

// Initialize Razorpay (only if credentials are provided)
let razorpay = null;
if (process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) {
  razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET
  });
}

// @desc    Create Razorpay order
exports.createRazorpayOrder = async (req, res) => {
  try {
    // Check if Razorpay is configured
    if (!razorpay) {
      return res.status(503).json({
        success: false,
        message: 'Payment gateway not configured. Please contact administrator.'
      });
    }

    const { orderId, amount } = req.body;

    // Verify order exists and belongs to user
    const order = await Order.findOne({ 
      _id: orderId, 
      user: req.user.userId 
    });

    if (!order) {
      return res.status(404).json({ 
        success: false, 
        message: 'Order not found' 
      });
    }

    // Create Razorpay order
    const options = {
      amount: Math.round(amount * 100), // Convert to paise
      currency: 'INR',
      receipt: order.orderId,
      notes: {
        orderId: order._id.toString(),
        userId: req.user.userId
      }
    };

    const razorpayOrder = await razorpay.orders.create(options);

    // Create transaction record without manually generating transactionId
    await Transaction.create({
      order: order._id,
      user: req.user.userId,
      amount: amount,
      razorpayOrderId: razorpayOrder.id,
      status: 'initiated'
    });

    // Update order with Razorpay order ID
    order.paymentInfo.razorpay_order_id = razorpayOrder.id;
    await order.save();

    res.json({
      success: true,
      razorpayOrder,
      key: process.env.RAZORPAY_KEY_ID
    });
  } catch (error) {
    console.error('Razorpay order creation error:', error);
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};

// @desc    Verify payment signature
exports.verifyPayment = async (req, res) => {
  try {
    const { 
      razorpay_order_id, 
      razorpay_payment_id, 
      razorpay_signature,
      orderId 
    } = req.body;

    // Verify signature
    const sign = razorpay_order_id + '|' + razorpay_payment_id;
    const expectedSign = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(sign.toString())
      .digest('hex');

    if (razorpay_signature !== expectedSign) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid payment signature' 
      });
    }

    // Update order
    const order = await Order.findById(orderId);
    
    if (!order) {
      return res.status(404).json({ 
        success: false, 
        message: 'Order not found' 
      });
    }

    order.paymentInfo = {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      status: 'completed',
      method: 'razorpay'
    };
    order.orderStatus = 'confirmed';
    order.statusHistory.push({
      status: 'confirmed',
      comment: 'Payment successful'
    });
    
    await order.save();

    // Update transaction
    await Transaction.findOneAndUpdate(
      { razorpayOrderId: razorpay_order_id },
      {
        razorpayPaymentId: razorpay_payment_id,
        razorpaySignature: razorpay_signature,
        status: 'successful',
        completedAt: new Date()
      }
    );

    res.json({
      success: true,
      message: 'Payment verified successfully',
      order
    });
  } catch (error) {
    console.error('Payment verification error:', error);
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};

// @desc    Handle Razorpay webhook
exports.handleWebhook = async (req, res) => {
  try {
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
    const signature = req.headers['x-razorpay-signature'];

    // Verify webhook signature
    if (webhookSecret) {
      const expectedSignature = crypto
        .createHmac('sha256', webhookSecret)
        .update(JSON.stringify(req.body))
        .digest('hex');

      if (signature !== expectedSignature) {
        return res.status(400).json({ 
          success: false, 
          message: 'Invalid webhook signature' 
        });
      }
    }

    const event = req.body.event;
    const payload = req.body.payload.payment.entity;

    switch (event) {
      case 'payment.captured':
        // Payment successful
        await Transaction.findOneAndUpdate(
          { razorpayPaymentId: payload.id },
          { 
            status: 'successful',
            paymentMethod: payload.method,
            completedAt: new Date()
          }
        );
        break;

      case 'payment.failed':
        // Payment failed
        await Transaction.findOneAndUpdate(
          { razorpayOrderId: payload.order_id },
          { 
            status: 'failed',
            failureReason: payload.error_description
          }
        );

        // Update order status
        const order = await Order.findOne({
          'paymentInfo.razorpay_order_id': payload.order_id
        });
        
        if (order) {
          order.paymentInfo.status = 'failed';
          await order.save();
        }
        break;

      default:
        console.log('Unhandled webhook event:', event);
    }

    res.json({ success: true });
  } catch (error) {
    console.error('Webhook error:', error);
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};
