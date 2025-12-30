const Order = require('../models/Order');
const Product = require('../models/Product');
const Seller = require('../models/Seller');

// @desc    Get seller's orders
exports.getSellerOrders = async (req, res) => {
  try {
    const sellerId = req.seller.sellerId;
    const { page = 1, limit = 10, status, dateFrom, dateTo } = req.query;

    // Build query to find orders containing seller's products
    let query = {
      'items.seller': sellerId
    };

    if (status) {
      query.orderStatus = status;
    }

    if (dateFrom || dateTo) {
      query.createdAt = {};
      if (dateFrom) query.createdAt.$gte = new Date(dateFrom);
      if (dateTo) query.createdAt.$lte = new Date(dateTo);
    }

    const skip = (page - 1) * limit;
    const orders = await Order.find(query)
      .populate('user', 'name email phone')
      .populate('items.product', 'name price')
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    const total = await Order.countDocuments(query);

    // Filter items to only show seller's items
    const sellerOrders = orders.map(order => {
      const sellerItems = order.items.filter(item => item.seller.toString() === sellerId);
      return {
        ...order.toObject(),
        items: sellerItems,
        sellerOrderStatus: order.statusHistory?.find(h => h.seller === sellerId)?.status || order.orderStatus
      };
    });

    res.status(200).json({
      success: true,
      count: sellerOrders.length,
      total,
      pages: Math.ceil(total / limit),
      orders: sellerOrders
    });
  } catch (error) {
    console.error('Error fetching seller orders:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get order details
exports.getOrderDetails = async (req, res) => {
  try {
    const { orderId } = req.params;
    const sellerId = req.seller.sellerId;

    const order = await Order.findById(orderId)
      .populate('user', 'name email phone')
      .populate('items.product')
      .populate('items.seller', 'storeName');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Verify seller has items in this order
    const sellerItems = order.items.filter(item => item.seller.toString() === sellerId);
    if (sellerItems.length === 0) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this order'
      });
    }

    res.status(200).json({
      success: true,
      order: {
        ...order.toObject(),
        items: sellerItems
      }
    });
  } catch (error) {
    console.error('Error fetching order details:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update order status
exports.updateOrderStatus = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { status, approve, reason, notes } = req.body;
    const sellerId = req.seller.sellerId;

    console.log('updateOrderStatus called:', { orderId, status, approve, reason, sellerId });

    // Handle cancel request approval/rejection (from /cancel-response route)
    if (approve !== undefined) {
      console.log('Processing cancel request approval/rejection');
      const order = await Order.findById(orderId);
      if (!order) {
        console.log('Order not found:', orderId);
        return res.status(404).json({
          success: false,
          message: 'Order not found'
        });
      }

      // Verify seller has items in this order
      const sellerItems = order.items.filter(item => item.seller.toString() === sellerId);
      if (sellerItems.length === 0) {
        return res.status(403).json({
          success: false,
          message: 'Not authorized to process this cancel request'
        });
      }

      if (!order.cancelRequest || !order.cancelRequest.requested) {
        return res.status(400).json({
          success: false,
          message: 'No cancel request found for this order'
        });
      }

      if (approve) {
        order.cancelRequest.approved = true;
        order.orderStatus = 'cancelled';
        order.cancelReason = order.cancelRequest.reason;
        
        // Restore product stock
        for (const item of order.items) {
          await Product.findByIdAndUpdate(
            item.product,
            { $inc: { stock: item.quantity } }
          );
        }
      } else {
        order.cancelRequest.rejected = true;
        order.cancelRequest.rejectionReason = reason;
      }

      order.cancelRequest.processedAt = new Date();
      
      if (!order.statusHistory) order.statusHistory = [];
      order.statusHistory.push({
        status: approve ? 'cancelled' : 'cancel_rejected',
        timestamp: new Date(),
        comment: approve ? 'Cancel request approved by seller' : 'Cancel request rejected by seller'
      });

      await order.save();

      return res.status(200).json({
        success: true,
        message: approve ? 'Cancel request approved' : 'Cancel request rejected',
        order
      });
    }

    const validOrderStatuses = ['ordered', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled'];
    const validReturnStatuses = ['approved', 'rejected', 'picked-up', 'inspected', 'refunded'];
    
    // Check if this is a return status or order status
    const isReturnStatus = validReturnStatuses.includes(status);
    const isOrderStatus = validOrderStatuses.includes(status);
    
    if (!isReturnStatus && !isOrderStatus) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status. Valid order statuses are: ' + validOrderStatuses.join(', ') + 
                 '. Valid return statuses are: ' + validReturnStatuses.join(', ')
      });
    }

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Verify seller has items in this order
    const sellerItems = order.items.filter(item => item.seller.toString() === sellerId);
    if (sellerItems.length === 0) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this order'
      });
    }

    // Check if this is a return status update
    const returnStatuses = ['approved', 'rejected', 'picked-up', 'inspected', 'refunded'];
    if (returnStatuses.includes(status)) {
      // Update return status
      if (!order.returnRequest || !order.returnRequest.requested) {
        return res.status(400).json({
          success: false,
          message: 'No return request found for this order'
        });
      }
      
      order.returnRequest.status = status;
      order.returnRequest.processedAt = new Date();
      
      if (status === 'picked-up') {
        order.returnRequest.pickedUpAt = new Date();
      } else if (status === 'inspected') {
        order.returnRequest.inspectedAt = new Date();
      } else if (status === 'refunded') {
        order.returnRequest.refundedAt = new Date();
        if (order.paymentInfo) {
          order.paymentInfo.status = 'refunded';
        }
      }
      
      if (req.body.notes) {
        order.returnRequest.sellerNotes = req.body.notes;
      }
    } else {
      // Update order status
      order.orderStatus = status;
    }
    
    if (!order.statusHistory) order.statusHistory = [];
    
    order.statusHistory.push({
      status,
      timestamp: new Date(),
      comment: `Status updated by seller to ${status}`
    });

    await order.save();

    res.status(200).json({
      success: true,
      message: 'Order status updated successfully',
      order
    });
  } catch (error) {
    console.error('Error updating order status:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Accept/Reject order
exports.updateOrderAcceptance = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { action, reason } = req.body;
    const sellerId = req.seller.sellerId;

    if (!['accept', 'reject'].includes(action)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid action'
      });
    }

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Verify seller has items in this order
    const sellerItems = order.items.filter(item => item.seller.toString() === sellerId);
    if (sellerItems.length === 0) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to accept/reject this order'
      });
    }

    if (action === 'reject') {
      order.orderStatus = 'cancelled';
      order.rejectionReason = reason;
    } else {
      order.orderStatus = 'confirmed';
    }

    if (!order.statusHistory) order.statusHistory = [];
    order.statusHistory.push({
      status: action === 'accept' ? 'confirmed' : 'cancelled',
      timestamp: new Date(),
      seller: sellerId,
      reason: reason
    });

    await order.save();

    res.status(200).json({
      success: true,
      message: `Order ${action}ed successfully`,
      order
    });
  } catch (error) {
    console.error('Error updating order acceptance:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get order stats
exports.getOrderStats = async (req, res) => {
  try {
    const sellerId = req.seller.sellerId;
    const { period = 'month' } = req.query;

    let dateFilter = {};
    const now = new Date();

    if (period === 'day') {
      dateFilter = {
        $gte: new Date(now.getFullYear(), now.getMonth(), now.getDate()),
        $lt: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
      };
    } else if (period === 'week') {
      const startOfWeek = new Date(now);
      startOfWeek.setDate(now.getDate() - now.getDay());
      dateFilter = {
        $gte: startOfWeek,
        $lt: new Date(startOfWeek.getTime() + 7 * 24 * 60 * 60 * 1000)
      };
    } else if (period === 'month') {
      dateFilter = {
        $gte: new Date(now.getFullYear(), now.getMonth(), 1),
        $lt: new Date(now.getFullYear(), now.getMonth() + 1, 1)
      };
    }

    const stats = await Order.aggregate([
      {
        $match: {
          'items.seller': req.seller.sellerId,
          createdAt: dateFilter
        }
      },
      {
        $group: {
          _id: null,
          totalOrders: { $sum: 1 },
          totalRevenue: { $sum: '$pricing.total' },
          avgOrderValue: { $avg: '$pricing.total' }
        }
      }
    ]);

    const ordersByStatus = await Order.aggregate([
      {
        $match: {
          'items.seller': req.seller.sellerId
        }
      },
      {
        $group: {
          _id: '$orderStatus',
          count: { $sum: 1 }
        }
      }
    ]);

    res.status(200).json({
      success: true,
      stats: stats[0] || { totalOrders: 0, totalRevenue: 0, avgOrderValue: 0 },
      ordersByStatus
    });
  } catch (error) {
    console.error('Error fetching order stats:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
