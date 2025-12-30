const Order = require('../models/Order');
const User = require('../models/User');

// Get seller's returns
const getSellerReturns = async (req, res) => {
  try {
    const sellerId = req.seller.sellerId;

    // Fetch orders with seller's items that have returns
    const orders = await Order.find({
      'items.seller': sellerId,
      'items.returnRequest': { $exists: true, $ne: null }
    }).populate('customer', 'name email').populate('items.product', 'name price');

    // Format returns data
    const returns = [];
    orders.forEach(order => {
      order.items.forEach(item => {
        if (item.seller.toString() === sellerId && item.returnRequest) {
          returns.push({
            _id: `${order._id}-${item._id}`,
            orderId: order._id,
            product: item.product,
            customer: order.customer,
            reason: item.returnRequest.reason,
            amount: item.price * item.quantity,
            status: item.returnRequest.status || 'requested',
            requestDate: item.returnRequest.date,
            notes: item.returnRequest.notes
          });
        }
      });
    });

    res.json({ returns });
  } catch (error) {
    console.error('Error fetching returns:', error);
    res.status(500).json({ message: 'Failed to fetch returns', error: error.message });
  }
};

// Update return status (approve/reject)
const updateReturnStatus = async (req, res) => {
  try {
    const { returnId } = req.params;
    const { action, reason } = req.body;
    const sellerId = req.seller.sellerId;

    // Parse return ID to get order ID and item ID
    const [orderId, itemId] = returnId.split('-');

    // Find order and update return status
    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Find the item with return request
    const item = order.items.find(i => i._id.toString() === itemId && i.seller.toString() === sellerId);
    if (!item || !item.returnRequest) {
      return res.status(404).json({ message: 'Return request not found' });
    }

    // Update return status
    if (action === 'approve') {
      item.returnRequest.status = 'approved';
      item.returnRequest.approvalDate = new Date();
      item.returnRequest.approvalNotes = reason;
    } else if (action === 'reject') {
      item.returnRequest.status = 'rejected';
      item.returnRequest.rejectionDate = new Date();
      item.returnRequest.rejectionReason = reason;
    }

    await order.save();

    res.json({ message: 'Return status updated successfully', return: item.returnRequest });
  } catch (error) {
    console.error('Error updating return:', error);
    res.status(500).json({ message: 'Failed to update return', error: error.message });
  }
};

// Get return statistics
const getReturnStats = async (req, res) => {
  try {
    const sellerId = req.seller.sellerId;

    const orders = await Order.find({
      'items.seller': sellerId,
      'items.returnRequest': { $exists: true, $ne: null }
    });

    let totalRequests = 0;
    let approved = 0;
    let rejected = 0;
    let pending = 0;
    let totalAmount = 0;

    orders.forEach(order => {
      order.items.forEach(item => {
        if (item.seller.toString() === sellerId && item.returnRequest) {
          totalRequests++;
          totalAmount += item.price * item.quantity;

          if (item.returnRequest.status === 'approved') {
            approved++;
          } else if (item.returnRequest.status === 'rejected') {
            rejected++;
          } else if (item.returnRequest.status === 'requested') {
            pending++;
          }
        }
      });
    });

    res.json({
      totalRequests,
      approved,
      rejected,
      pending,
      totalAmount: parseFloat(totalAmount.toFixed(2)),
      approvalRate: totalRequests > 0 ? ((approved / totalRequests) * 100).toFixed(1) : 0
    });
  } catch (error) {
    console.error('Error fetching return stats:', error);
    res.status(500).json({ message: 'Failed to fetch return stats', error: error.message });
  }
};

module.exports = {
  getSellerReturns,
  updateReturnStatus,
  getReturnStats
};
