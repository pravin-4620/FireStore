const Product = require('../models/Product');
const Order = require('../models/Order');
const User = require('../models/User');

// @desc    Get seller dashboard stats
exports.getDashboard = async (req, res) => {
  try {
    // Get total products
    const totalProducts = await Product.countDocuments({ 
      seller: req.user.userId,
      isActive: true 
    });

    // Get total orders containing seller's products
    const orders = await Order.find({ 
      'items.seller': req.user.userId 
    });

    const totalOrders = orders.length;

    // Calculate total revenue
    let totalRevenue = 0;
    orders.forEach(order => {
      order.items.forEach(item => {
        if (item.seller.toString() === req.user.userId) {
          totalRevenue += item.price * item.quantity;
        }
      });
    });

    // Get pending orders
    const pendingOrders = orders.filter(order => 
      ['ordered', 'confirmed'].includes(order.orderStatus)
    ).length;

    // Get low stock products
    const lowStockProducts = await Product.countDocuments({
      seller: req.user.userId,
      stock: { $lt: 10 },
      isActive: true
    });

    // Recent orders
    const recentOrders = await Order.find({ 
      'items.seller': req.user.userId 
    })
    .populate('user', 'name email')
    .sort('-createdAt')
    .limit(5);

    res.json({
      success: true,
      stats: {
        totalProducts,
        totalOrders,
        totalRevenue: totalRevenue.toFixed(2),
        pendingOrders,
        lowStockProducts
      },
      recentOrders
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};

// @desc    Get seller products
exports.getSellerProducts = async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    
    const query = { seller: req.user.userId };
    
    if (status === 'active') {
      query.isActive = true;
    } else if (status === 'inactive') {
      query.isActive = false;
    }

    const products = await Product.find(query)
      .sort('-createdAt')
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const count = await Product.countDocuments(query);

    res.json({
      success: true,
      products,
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

// @desc    Get seller orders
exports.getSellerOrders = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    
    const query = { 'items.seller': req.user.userId };
    
    if (status) {
      query.orderStatus = status;
    }

    const orders = await Order.find(query)
      .populate('user', 'name email phone')
      .populate('items.product', 'name images')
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

// @desc    Get sales report
exports.getSalesReport = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    const query = { 
      'items.seller': req.user.userId,
      orderStatus: { $in: ['confirmed', 'packed', 'shipped', 'delivered'] }
    };

    if (startDate && endDate) {
      query.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    const orders = await Order.find(query)
      .populate('items.product', 'name category');

    // Calculate metrics
    let totalSales = 0;
    let totalOrders = orders.length;
    const productSales = {};
    const categorySales = {};

    orders.forEach(order => {
      order.items.forEach(item => {
        if (item.seller.toString() === req.user.userId) {
          const itemTotal = item.price * item.quantity;
          totalSales += itemTotal;

          // Track product sales
          const productId = item.product._id.toString();
          if (!productSales[productId]) {
            productSales[productId] = {
              name: item.product.name,
              quantity: 0,
              revenue: 0
            };
          }
          productSales[productId].quantity += item.quantity;
          productSales[productId].revenue += itemTotal;

          // Track category sales
          const category = item.product.category;
          if (!categorySales[category]) {
            categorySales[category] = {
              category,
              revenue: 0,
              count: 0
            };
          }
          categorySales[category].revenue += itemTotal;
          categorySales[category].count += item.quantity;
        }
      });
    });

    // Convert to arrays and sort
    const topProducts = Object.values(productSales)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 10);

    const categoryBreakdown = Object.values(categorySales)
      .sort((a, b) => b.revenue - a.revenue);

    res.json({
      success: true,
      report: {
        totalSales: totalSales.toFixed(2),
        totalOrders,
        averageOrderValue: (totalSales / totalOrders).toFixed(2),
        topProducts,
        categoryBreakdown
      }
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};
