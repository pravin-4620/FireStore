const jwt = require('jsonwebtoken');
const Seller = require('../models/Seller');

// Protect seller routes
exports.protectSeller = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ 
      success: false, 
      message: 'Not authorized to access this route' 
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.seller = decoded;
    
    // Fetch seller from database
    const seller = await Seller.findById(decoded.sellerId);
    if (!seller) {
      return res.status(404).json({ 
        success: false, 
        message: 'Seller not found' 
      });
    }

    if (seller.accountStatus === 'suspended') {
      return res.status(403).json({ 
        success: false, 
        message: `Account suspended. Reason: ${seller.suspensionReason}` 
      });
    }

    req.seller = decoded;
    req.sellerData = seller;
    next();
  } catch (error) {
    return res.status(401).json({ 
      success: false, 
      message: 'Not authorized to access this route' 
    });
  }
};

// Generate JWT Token for Seller
exports.generateSellerToken = (sellerId) => {
  return jwt.sign({ sellerId, role: 'seller' }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '30d'
  });
};
