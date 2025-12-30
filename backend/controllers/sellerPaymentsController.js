const Seller = require('../models/Seller');
const Order = require('../models/Order');

// @desc    Get seller earnings
exports.getEarnings = async (req, res) => {
  try {
    const sellerId = req.seller.sellerId;
    const { period = 'all' } = req.query;

    let dateFilter = {};
    const now = new Date();

    if (period === 'today') {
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

    const query = { 'items.seller': sellerId };
    if (Object.keys(dateFilter).length > 0) {
      query.createdAt = dateFilter;
    }

    const earnings = await Order.aggregate([
      {
        $match: query
      },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$pricing.total' },
          totalOrders: { $sum: 1 }
        }
      }
    ]);

    const seller = await Seller.findById(sellerId);

    res.status(200).json({
      success: true,
      earnings: earnings[0] || { totalRevenue: 0, totalOrders: 0 },
      seller: {
        totalEarnings: seller.totalEarnings,
        pendingSettlement: seller.pendingSettlement,
        settledAmount: seller.settledAmount,
        lastPayoutDate: seller.lastPayoutDate,
        commissionRate: seller.commissionRate
      }
    });
  } catch (error) {
    console.error('Error fetching earnings:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get transaction history
exports.getTransactionHistory = async (req, res) => {
  try {
    const sellerId = req.seller.sellerId;
    const { page = 1, limit = 10 } = req.query;

    const skip = (page - 1) * limit;

    const transactions = await Order.find({ 'items.seller': sellerId })
      .select('orderId pricing.total paymentInfo createdAt')
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    const total = await Order.countDocuments({ 'items.seller': sellerId });

    const formattedTransactions = transactions.map(order => ({
      transactionId: order._id,
      orderId: order.orderId,
      amount: order.pricing.total,
      paymentMethod: order.paymentInfo.method,
      status: order.paymentInfo.status,
      date: order.createdAt
    }));

    res.status(200).json({
      success: true,
      count: formattedTransactions.length,
      total,
      pages: Math.ceil(total / limit),
      transactions: formattedTransactions
    });
  } catch (error) {
    console.error('Error fetching transaction history:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get payment reports
exports.getPaymentReports = async (req, res) => {
  try {
    const sellerId = req.seller.sellerId;
    const { startDate, endDate } = req.query;

    let dateFilter = {};
    if (startDate && endDate) {
      dateFilter = {
        createdAt: {
          $gte: new Date(startDate),
          $lte: new Date(endDate)
        }
      };
    }

    const query = { 'items.seller': sellerId, ...dateFilter };

    const reportData = await Order.aggregate([
      {
        $match: query
      },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$createdAt' }
          },
          dailyRevenue: { $sum: '$pricing.total' },
          orderCount: { $sum: 1 }
        }
      },
      {
        $sort: { _id: 1 }
      }
    ]);

    const summary = await Order.aggregate([
      {
        $match: query
      },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$pricing.total' },
          totalOrders: { $sum: 1 },
          avgOrderValue: { $avg: '$pricing.total' }
        }
      }
    ]);

    res.status(200).json({
      success: true,
      report: reportData,
      summary: summary[0] || { totalRevenue: 0, totalOrders: 0, avgOrderValue: 0 }
    });
  } catch (error) {
    console.error('Error generating payment report:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Request payout
exports.requestPayout = async (req, res) => {
  try {
    const sellerId = req.seller.sellerId;
    const { amount } = req.body;

    const seller = await Seller.findById(sellerId);
    if (!seller) {
      return res.status(404).json({
        success: false,
        message: 'Seller not found'
      });
    }

    if (!seller.bankDetails || !seller.bankDetails.accountNumber) {
      return res.status(400).json({
        success: false,
        message: 'Please update bank details before requesting payout'
      });
    }

    if (seller.pendingSettlement < amount) {
      return res.status(400).json({
        success: false,
        message: 'Insufficient pending settlement amount'
      });
    }

    // Deduct from pending and add to settled (in real scenario, process with payment gateway)
    seller.pendingSettlement -= amount;
    seller.settledAmount += amount;
    seller.lastPayoutDate = new Date();

    await seller.save();

    res.status(200).json({
      success: true,
      message: 'Payout request submitted successfully',
      seller: {
        pendingSettlement: seller.pendingSettlement,
        settledAmount: seller.settledAmount,
        lastPayoutDate: seller.lastPayoutDate
      }
    });
  } catch (error) {
    console.error('Error requesting payout:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get payment methods
exports.getPaymentMethods = async (req, res) => {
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
      bankDetails: seller.bankDetails || {}
    });
  } catch (error) {
    console.error('Error fetching payment methods:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
