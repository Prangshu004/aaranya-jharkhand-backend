/**
 * Public Product Controller
 * Business logic for public product browsing and viewing
 */

const Product = require('../models/Product');
const Seller = require('../models/Seller');

// @desc    Get all products with filtering and pagination
// @route   GET /api/products/public
// @access  Public
const getAllProducts = async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 20, 
      category, 
      minPrice, 
      maxPrice, 
      city, 
      state,
      sortBy = 'createdAt',
      sortOrder = -1
    } = req.query;
    
    // Build filter
    const filter = {
      isActive: true,
      isApproved: true
    };
    
    if (category) {
      filter.category = category;
    }
    
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = parseFloat(minPrice);
      if (maxPrice) filter.price.$lte = parseFloat(maxPrice);
    }
    
    if (city) {
      filter.city = new RegExp(city, 'i');
    }
    
    if (state) {
      filter.state = new RegExp(state, 'i');
    }
    
    // Build sort object
    const sort = {};
    sort[sortBy] = sortOrder === 'asc' ? 1 : -1;
    
    // Execute query with pagination
    const products = await Product.find(filter)
      .sort(sort)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .populate('seller', 'name');
    
    // Get total count for pagination
    const total = await Product.countDocuments(filter);
    
    res.json({
      success: true,
      count: products.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      data: products
    });
  } catch (error) {
    console.error('Error fetching products:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching products'
    });
  }
};

// @desc    Search products by query
// @route   GET /api/products/public/search/:query
// @access  Public
const searchProducts = async (req, res) => {
  try {
    const { query } = req.params;
    const { page = 1, limit = 20 } = req.query;
    
    if (!query) {
      return res.status(400).json({
        success: false,
        message: 'Search query is required'
      });
    }
    
    const products = await Product.searchProducts(query)
      .limit(limit * 1)
      .skip((page - 1) * limit);
    
    const total = await Product.countDocuments({
      $text: { $search: query },
      isActive: true,
      isApproved: true
    });
    
    res.json({
      success: true,
      count: products.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      data: products
    });
  } catch (error) {
    console.error('Error searching products:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while searching products'
    });
  }
};

// @desc    Get products by category
// @route   GET /api/products/public/category/:category
// @access  Public
const getProductsByCategory = async (req, res) => {
  try {
    const { category } = req.params;
    const { page = 1, limit = 20 } = req.query;
    
    const products = await Product.findByCategory(category)
      .limit(limit * 1)
      .skip((page - 1) * limit);
    
    const total = await Product.countDocuments({
      category,
      isActive: true,
      isApproved: true
    });
    
    res.json({
      success: true,
      count: products.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      data: products
    });
  } catch (error) {
    console.error('Error fetching products by category:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching products by category'
    });
  }
};

// @desc    Get nearby products
// @route   GET /api/products/public/nearby/:longitude/:latitude
// @access  Public
const getNearbyProducts = async (req, res) => {
  try {
    const { longitude, latitude } = req.params;
    const { maxDistance = 10000, page = 1, limit = 20 } = req.query; // Default 10km
    
    const products = await Product.findNearLocation(
      parseFloat(longitude),
      parseFloat(latitude),
      parseInt(maxDistance)
    )
    .limit(limit * 1)
    .skip((page - 1) * limit);
    
    const total = await Product.countDocuments({
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(longitude), parseFloat(latitude)]
          },
          $maxDistance: parseInt(maxDistance)
        }
      },
      isActive: true,
      isApproved: true
    });
    
    res.json({
      success: true,
      count: products.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      data: products
    });
  } catch (error) {
    console.error('Error fetching nearby products:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching nearby products'
    });
  }
};

// @desc    Get a specific product by ID
// @route   GET /api/products/public/:id
// @access  Public
const getProductById = async (req, res) => {
  try {
    const product = await Product.findOne({
      _id: req.params.id,
      isActive: true,
      isApproved: true
    }).populate('seller', 'name shopName');
    
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }
    
    res.json({
      success: true,
      data: product
    });
  } catch (error) {
    console.error('Error fetching product:', error);
    if (error.kind === 'ObjectId') {
      return res.status(400).json({
        success: false,
        message: 'Invalid product ID format'
      });
    }
    res.status(500).json({
      success: false,
      message: 'Server error while fetching product'
    });
  }
};

// @desc    Get products by seller
// @route   GET /api/products/public/seller/:sellerId
// @access  Public
const getProductsBySeller = async (req, res) => {
  try {
    const { sellerId } = req.params;
    const { page = 1, limit = 20 } = req.query;
    
    const products = await Product.find({
      seller: sellerId,
      isActive: true,
      isApproved: true
    })
    .sort({ createdAt: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit);
    
    const total = await Product.countDocuments({
      seller: sellerId,
      isActive: true,
      isApproved: true
    });
    
    res.json({
      success: true,
      count: products.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      data: products
    });
  } catch (error) {
    console.error('Error fetching products by seller:', error);
    if (error.kind === 'ObjectId') {
      return res.status(400).json({
        success: false,
        message: 'Invalid seller ID format'
      });
    }
    res.status(500).json({
      success: false,
      message: 'Server error while fetching products by seller'
    });
  }
};

// @desc    Get top-rated products
// @route   GET /api/products/public/top-rated
// @access  Public
const getTopRatedProducts = async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    
    const products = await Product.find({
      isActive: true,
      isApproved: true,
      totalRatings: { $gte: 1 }
    })
    .sort({ averageRating: -1, totalRatings: -1 })
    .limit(parseInt(limit));
    
    res.json({
      success: true,
      count: products.length,
      data: products
    });
  } catch (error) {
    console.error('Error fetching top-rated products:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching top-rated products'
    });
  }
};

// @desc    Get products by price range
// @route   GET /api/products/public/price-range/:min/:max
// @access  Public
const getProductsByPriceRange = async (req, res) => {
  try {
    const { min, max } = req.params;
    const { page = 1, limit = 20 } = req.query;
    
    const products = await Product.find({
      price: {
        $gte: parseFloat(min),
        $lte: parseFloat(max)
      },
      isActive: true,
      isApproved: true
    })
    .sort({ price: 1 })
    .limit(limit * 1)
    .skip((page - 1) * limit);
    
    const total = await Product.countDocuments({
      price: {
        $gte: parseFloat(min),
        $lte: parseFloat(max)
      },
      isActive: true,
      isApproved: true
    });
    
    res.json({
      success: true,
      count: products.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      data: products
    });
  } catch (error) {
    console.error('Error fetching products by price range:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching products by price range'
    });
  }
};

module.exports = {
  getAllProducts,
  searchProducts,
  getProductsByCategory,
  getNearbyProducts,
  getProductById,
  getProductsBySeller,
  getTopRatedProducts,
  getProductsByPriceRange
};