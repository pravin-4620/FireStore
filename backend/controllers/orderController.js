const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');

// @desc    Create new order
exports.createOrder = async (req, res) => {
  try {
    const { shippingAddress, paymentInfo } = req.body;

    // Get user's cart
    const cart = await Cart.findOne({ user: req.user.userId })
      .populate('items.product');

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ 
        success: false, 
        message: 'Cart is empty' 
      });
    }

    // Validate stock availability
    for (const item of cart.items) {
      const product = await Product.findById(item.product._id);
      if (product.stock < item.quantity) {
        return res.status(400).json({ 
          success: false, 
          message: `Insufficient stock for ${product.name}` 
        });
      }
    }

    // Calculate pricing
    const subtotal = cart.items.reduce((total, item) => {
      return total + (item.price * item.quantity);
    }, 0);

    const gstRate = 0.18; // 18% GST
    const gst = subtotal * gstRate;
    const shippingCharges = subtotal > 1000 ? 0 : 50;
    const total = subtotal + gst + shippingCharges;

    // Create order items
    const orderItems = cart.items.map(item => ({
      product: item.product._id,
      name: item.product.name,
      quantity: item.quantity,
      price: item.price,
      seller: item.product.seller
    }));

    // Create order
    const order = await Order.create({
      user: req.user.userId,
      items: orderItems,
      shippingAddress,
      paymentInfo: {
        ...paymentInfo,
        status: 'pending'
      },
      pricing: {
        subtotal,
        gst,
        tax: gst,
        shippingCharges,
        total
      },
      orderStatus: 'ordered',
      statusHistory: [{
        status: 'ordered',
        timestamp: new Date()
      }]
    });

    // Update product stock
    for (const item of cart.items) {
      await Product.findByIdAndUpdate(
        item.product._id,
        { $inc: { stock: -item.quantity } }
      );
    }

    // Clear cart
    cart.items = [];
    await cart.save();

    res.status(201).json({
      success: true,
      message: 'Order created successfully',
      order
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};

// @desc    Get user orders
exports.getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user.userId })
      .populate({
        path: 'items.product',
        select: 'name images seller',
        populate: {
          path: 'seller',
          select: 'storeName name email phone'
        }
      })
      .sort('-createdAt');

    res.json({
      success: true,
      orders
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};

// @desc    Get order by ID
exports.getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate({
        path: 'items.product',
        select: 'name images seller',
        populate: {
          path: 'seller',
          select: 'storeName name email phone'
        }
      })
      .populate('items.seller', 'storeName name email phone')
      .populate('invoice');

    if (!order) {
      return res.status(404).json({ 
        success: false, 
        message: 'Order not found' 
      });
    }

    // Check if user is authorized to view this order
    if (order.user.toString() !== req.user.userId && req.user.role !== 'admin') {
      // Check if user is seller of any item in the order
      const isSeller = order.items.some(
        item => item.seller.toString() === req.user.userId
      );
      
      if (!isSeller) {
        return res.status(403).json({ 
          success: false, 
          message: 'Not authorized to view this order' 
        });
      }
    }

    res.json({
      success: true,
      order
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};

// @desc    Cancel order
exports.cancelOrder = async (req, res) => {
  try {
    const { reason } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ 
        success: false, 
        message: 'Order not found' 
      });
    }

    if (order.user.toString() !== req.user.userId) {
      return res.status(403).json({ 
        success: false, 
        message: 'Not authorized' 
      });
    }

    if (!['ordered', 'confirmed'].includes(order.orderStatus)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Order cannot be cancelled at this stage' 
      });
    }

    order.orderStatus = 'cancelled';
    order.cancelReason = reason;
    order.statusHistory.push({
      status: 'cancelled',
      comment: reason
    });

    // Restore product stock
    for (const item of order.items) {
      await Product.findByIdAndUpdate(
        item.product,
        { $inc: { stock: item.quantity } }
      );
    }

    await order.save();

    res.json({
      success: true,
      message: 'Order cancelled successfully',
      order
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};

// @desc    Request order cancellation
exports.requestCancel = async (req, res) => {
  try {
    const { reason } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ 
        success: false, 
        message: 'Order not found' 
      });
    }

    if (order.user.toString() !== req.user.userId) {
      return res.status(403).json({ 
        success: false, 
        message: 'Not authorized' 
      });
    }

    if (!['ordered', 'confirmed'].includes(order.orderStatus)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Order cannot be cancelled at this stage' 
      });
    }

    if (order.cancelRequest?.requested) {
      return res.status(400).json({ 
        success: false, 
        message: 'Cancellation already requested' 
      });
    }

    order.cancelRequest = {
      requested: true,
      reason: reason,
      requestedAt: new Date()
    };

    await order.save();

    res.json({
      success: true,
      message: 'Cancel request submitted successfully',
      order
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};

// @desc    Request order return
exports.requestReturn = async (req, res) => {
  try {
    const { reason } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ 
        success: false, 
        message: 'Order not found' 
      });
    }

    if (order.user.toString() !== req.user.userId) {
      return res.status(403).json({ 
        success: false, 
        message: 'Not authorized' 
      });
    }

    if (order.orderStatus !== 'delivered') {
      return res.status(400).json({ 
        success: false, 
        message: 'Only delivered orders can be returned' 
      });
    }

    if (order.returnRequest?.requested) {
      return res.status(400).json({ 
        success: false, 
        message: 'Return already requested' 
      });
    }

    order.returnRequest = {
      requested: true,
      reason: reason,
      status: 'pending',
      requestedAt: new Date()
    };

    await order.save();

    res.json({
      success: true,
      message: 'Return request submitted successfully',
      order
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};

// @desc    Get seller orders
exports.getSellerOrders = async (req, res) => {
  try {
    const orders = await Order.find({ 
      'items.seller': req.user.userId 
    })
    .populate('user', 'name email phone')
    .populate('items.product', 'name images')
    .sort('-createdAt');

    res.json({
      success: true,
      orders
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};

// @desc    Update order status
exports.updateOrderStatus = async (req, res) => {
  try {
    const { status, comment } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ 
        success: false, 
        message: 'Order not found' 
      });
    }

    // Check if seller is authorized (owns at least one item in order)
    if (req.user.role === 'seller') {
      const isSeller = order.items.some(
        item => item.seller.toString() === req.user.userId
      );
      
      if (!isSeller) {
        return res.status(403).json({ 
          success: false, 
          message: 'Not authorized' 
        });
      }
    }

    order.orderStatus = status;
    order.statusHistory.push({
      status,
      comment
    });

    if (status === 'delivered') {
      order.deliveryDate = new Date();
    }

    await order.save();

    res.json({
      success: true,
      message: 'Order status updated successfully',
      order
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};

// @desc    Get all orders (Admin)
exports.getAllOrders = async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    
    const query = {};
    if (status) {
      query.orderStatus = status;
    }

    const orders = await Order.find(query)
      .populate('user', 'name email')
      .populate('items.product', 'name')
      .sort('-createdAt')
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const count = await Order.countDocuments(query);

    res.json({
      success: true,
      orders,
      totalPages: Math.ceil(count / limit),
      currentPage: Number(page),
      total: count
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};
