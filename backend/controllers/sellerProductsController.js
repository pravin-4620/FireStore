const Product = require('../models/Product');
const Seller = require('../models/Seller');

// @desc    Get all seller's products
exports.getSellerProducts = async (req, res) => {
  try {
    const sellerId = req.seller.sellerId;
    const { page = 1, limit = 10, search, category } = req.query;

    let query = { seller: sellerId };

    if (search) {
      query.name = { $regex: search, $options: 'i' };
    }

    if (category) {
      query.category = category;
    }

    const skip = (page - 1) * limit;
    const products = await Product.find(query)
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    const total = await Product.countDocuments(query);

    res.status(200).json({
      success: true,
      count: products.length,
      total,
      pages: Math.ceil(total / limit),
      products
    });
  } catch (error) {
    console.error('Error fetching seller products:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Add new product
exports.addProduct = async (req, res) => {
  try {
    const {
      name,
      description,
      category,
      price,
      discount,
      stock,
      safetyInstructions,
      specifications
    } = req.body;

    // Validation
    if (!name || !category || !price || stock === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields'
      });
    }

    if (!safetyInstructions) {
      return res.status(400).json({
        success: false,
        message: 'Please provide safety instructions'
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a product image (JPG/JPEG only)'
      });
    }

    // Build image URL from uploaded file
    const imageUrl = `/uploads/products/${req.file.filename}`;

    const product = await Product.create({
      name,
      description,
      category,
      price,
      discount: discount || 0,
      stock,
      images: [{ url: imageUrl }],
      seller: req.seller.sellerId,
      safetyInstructions,
      specifications: typeof specifications === 'string' ? JSON.parse(specifications) : (specifications || {}),
      isActive: true
    });

    // Update seller's product count
    await Seller.findByIdAndUpdate(
      req.seller.sellerId,
      { $inc: { totalProducts: 1 } }
    );

    res.status(201).json({
      success: true,
      message: 'Product added successfully',
      product
    });
  } catch (error) {
    console.error('Error adding product:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update product
exports.updateProduct = async (req, res) => {
  try {
    const { productId } = req.params;
    const {
      name,
      description,
      category,
      price,
      discount,
      stock,
      safetyInstructions,
      specifications,
      isActive
    } = req.body;

    let product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Verify seller ownership
    if (product.seller.toString() !== req.seller.sellerId) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this product'
      });
    }

    // Update fields
    if (name) product.name = name;
    if (description) product.description = description;
    if (category) product.category = category;
    if (price) product.price = price;
    if (discount !== undefined) product.discount = discount;
    if (stock !== undefined) product.stock = stock;
    if (safetyInstructions) product.safetyInstructions = safetyInstructions;
    if (specifications) {
      product.specifications = typeof specifications === 'string' ? JSON.parse(specifications) : specifications;
    }
    if (isActive !== undefined) {
      product.isActive = isActive === 'true' || isActive === true;
    }

    // Handle image update if new image is uploaded
    if (req.file) {
      const imageUrl = `/uploads/products/${req.file.filename}`;
      product.images = [{ url: imageUrl }];
    }

    await product.save();

    res.status(200).json({
      success: true,
      message: 'Product updated successfully',
      product
    });
  } catch (error) {
    console.error('Error updating product:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Delete product
exports.deleteProduct = async (req, res) => {
  try {
    const { productId } = req.params;

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Verify seller ownership
    if (product.seller.toString() !== req.seller.sellerId) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this product'
      });
    }

    await Product.findByIdAndDelete(productId);

    // Update seller's product count
    await Seller.findByIdAndUpdate(
      req.seller.sellerId,
      { $inc: { totalProducts: -1 } }
    );

    res.status(200).json({
      success: true,
      message: 'Product deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting product:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get product details
exports.getProductDetails = async (req, res) => {
  try {
    const { productId } = req.params;

    const product = await Product.findById(productId).populate('seller', 'storeName');
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Verify seller ownership
    if (product.seller._id.toString() !== req.seller.sellerId) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this product'
      });
    }

    res.status(200).json({
      success: true,
      product
    });
  } catch (error) {
    console.error('Error fetching product:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get low stock products
exports.getLowStockProducts = async (req, res) => {
  try {
    const sellerId = req.seller.sellerId;
    const threshold = parseInt(req.query.threshold) || 10;

    const products = await Product.find({
      seller: sellerId,
      stock: { $lt: threshold }
    }).sort({ stock: 1 });

    res.status(200).json({
      success: true,
      count: products.length,
      products
    });
  } catch (error) {
    console.error('Error fetching low stock products:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
