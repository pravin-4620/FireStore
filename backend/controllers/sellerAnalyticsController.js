const Order = require('../models/Order');

// Get analytics data for seller
const getAnalytics = async (req, res) => {
  try {
    const { period = 'month' } = req.query;
    const sellerId = req.seller.sellerId;

    // Calculate date range
    const now = new Date();
    let startDate = new Date();
    
    switch(period) {
      case 'week':
        startDate.setDate(now.getDate() - 7);
        break;
      case 'month':
        startDate.setMonth(now.getMonth() - 1);
        break;
      case 'quarter':
        startDate.setMonth(now.getMonth() - 3);
        break;
      case 'year':
        startDate.setFullYear(now.getFullYear() - 1);
        break;
      default:
        startDate = new Date(0);
    }

    // Get all orders with seller's items
    const orders = await Order.find({
      'items.seller': sellerId,
      createdAt: { $gte: startDate }
    }).populate('items.product');

    // Calculate metrics
    const totalSales = orders.reduce((sum, order) => {
      const sellerItems = order.items.filter(item => item.seller.toString() === sellerId);
      const amount = sellerItems.reduce((itemSum, item) => itemSum + (item.price * item.quantity), 0);
      return sum + amount;
    }, 0);

    const totalOrders = orders.length;
    const avgOrderValue = totalOrders > 0 ? totalSales / totalOrders : 0;

    // Get top products
    const productSales = {};
    orders.forEach(order => {
      order.items.forEach(item => {
        if (item.seller.toString() === sellerId) {
          if (!productSales[item.product._id]) {
            productSales[item.product._id] = {
              _id: item.product._id,
              name: item.product.name,
              unitsSold: 0,
              revenue: 0,
              rating: item.product.rating || 0
            };
          }
          productSales[item.product._id].unitsSold += item.quantity;
          productSales[item.product._id].revenue += item.price * item.quantity;
        }
      });
    });

    const topProducts = Object.values(productSales)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);

    res.json({
      period,
      totalSales: parseFloat(totalSales.toFixed(2)),
      totalOrders,
      avgOrderValue: parseFloat(avgOrderValue.toFixed(2)),
      conversionRate: ((totalOrders / (totalOrders + 100)) * 100).toFixed(1),
      topProducts
    });
  } catch (error) {
    console.error('Error fetching analytics:', error);
    res.status(500).json({ message: 'Failed to fetch analytics', error: error.message });
  }
};

module.exports = {
  getAnalytics
};
