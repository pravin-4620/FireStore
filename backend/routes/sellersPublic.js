const express = require('express');
const router = express.Router();
const Seller = require('../models/Seller');
const Product = require('../models/Product');

// @desc    Get public seller profile
// @route   GET /api/sellers/:sellerId/public
// @access  Public
router.get('/:sellerId/public', async (req, res) => {
  try {
    const seller = await Seller.findById(req.params.sellerId);
    
    if (!seller) {
      return res.status(404).json({ 
        success: false, 
        message: 'Seller not found' 
      });
    }

    // Return only public information
    const publicProfile = {
      _id: seller._id,
      storeName: seller.storeName,
      storeDescription: seller.storeDescription,
      storeLogo: seller.storeLogo,
      storeBanner: seller.storeBanner,
      email: seller.email,
      phone: seller.phone,
      firstName: seller.firstName,
      lastName: seller.lastName,
      businessType: seller.businessType,
      address: seller.address,
      totalProducts: seller.totalProducts,
      totalOrders: seller.totalOrders,
      averageRating: seller.averageRating,
      totalReviews: seller.totalReviews,
      isVerified: seller.isVerified,
      accountStatus: seller.accountStatus,
      createdAt: seller.createdAt
    };

    res.json({ 
      success: true, 
      seller: publicProfile 
    });
  } catch (error) {
    console.error('Error fetching seller profile:', error);
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
});

module.exports = router;
