/**
 * Product Controller
 * Business logic for product management by sellers
 */

const Product = require('../models/Product');
const Seller = require('../models/Seller');

// @desc    Create a new product
// @route   POST /api/products
// @access  Private (seller or admin)
const createProduct = async (req, res) => {
  try {
    const {
      name,
      description,
      category,
      price,
      stock,
      images,
      tags,
      location,
      address,
      city,
      state,
      sellerId // For admin to specify which seller to create product for
    } = req.body;

    // Validate required fields
    if (!name || !category || price === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Required fields missing: name, category, and price are required'
      });
    }

    // Determine seller ID - if admin and sellerId provided, use that; otherwise use current user
    const targetSellerId = (['admin', 'superadmin'].includes(req.user.role) && sellerId) ? sellerId : req.user.id;

    // Get seller profile to ensure it exists
    const sellerProfile = await Seller.findOne({ user: targetSellerId });
    if (!sellerProfile) {
      return res.status(404).json({
        success: false,
        message: 'Seller profile not found. Please complete the seller profile first.'
      });
    }

    // Create product object
    const productData = {
      seller: targetSellerId,
      name,
      description,
      category,
      price,
      stock: stock !== undefined ? stock : 0,
      images,
      tags,
      location,
      address,
      city,
      state
    };

    const product = new Product(productData);
    await product.save();

    // Add product to seller's product list
    await sellerProfile.addProduct(product._id);

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      data: product
    });
  } catch (error) {
    console.error('Error creating product:', error);
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(e => e.message);
      return res.status(400).json({
        success: false,
        message: 'Validation Error',
        errors: errors
      });
    }
    res.status(500).json({
      success: false,
      message: 'Server error while creating product',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get all products for the authenticated seller
// @route   GET /api/products
// @access  Private (seller or admin)
const getSellerProducts = async (req, res) => {
  try {
    // If admin and sellerId query parameter is provided, view that specific seller's products
    // Otherwise, view the authenticated user's own products
    let sellerId = req.user.id;
    if (['admin', 'superadmin'].includes(req.user.role) && req.query.sellerId) {
      sellerId = req.query.sellerId;
    }
    
    const products = await Product.find({ seller: sellerId })
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: products.length,
      data: products
    });
  } catch (error) {
    console.error('Error fetching seller products:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching products'
    });
  }
};

// @desc    Get a specific product by ID (must belong to the seller, or admin can view any)
// @route   GET /api/products/:id
// @access  Private (seller or admin)
const getProductById = async (req, res) => {
  try {
    // Build query - if admin, can access any product; otherwise must belong to seller
    const query = { _id: req.params.id };
    if (!['admin', 'superadmin'].includes(req.user.role)) {
      query.seller = req.user.id;
    }
    
    const product = await Product.findOne(query);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found or you do not have permission to access it'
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

// @desc    Update a product (must belong to the seller, or admin can update any)
// @route   PUT /api/products/:id
// @access  Private (seller or admin)
const updateProduct = async (req, res) => {
  try {
    const {
      name,
      description,
      category,
      price,
      stock,
      images,
      tags,
      location,
      address,
      city,
      state,
      isActive
    } = req.body;

    // Build query - if admin, can access any product; otherwise must belong to seller
    const query = { _id: req.params.id };
    if (!['admin', 'superadmin'].includes(req.user.role)) {
      query.seller = req.user.id;
    }

    // Check if product exists and user has permission
    const product = await Product.findOne(query);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found or you do not have permission to update it'
      });
    }

    // Update product fields
    if (name !== undefined) product.name = name;
    if (description !== undefined) product.description = description;
    if (category !== undefined) product.category = category;
    if (price !== undefined) product.price = price;
    if (stock !== undefined) product.stock = stock;
    if (images !== undefined) product.images = images;
    if (tags !== undefined) product.tags = tags;
    if (location !== undefined) product.location = location;
    if (address !== undefined) product.address = address;
    if (city !== undefined) product.city = city;
    if (state !== undefined) product.state = state;
    if (isActive !== undefined) product.isActive = isActive;

    product.updatedAt = Date.now();
    await product.save();

    res.json({
      success: true,
      message: 'Product updated successfully',
      data: product
    });
  } catch (error) {
    console.error('Error updating product:', error);
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(e => e.message);
      return res.status(400).json({
        success: false,
        message: 'Validation Error',
        errors: errors
      });
    }
    if (error.kind === 'ObjectId') {
      return res.status(400).json({
        success: false,
        message: 'Invalid product ID format'
      });
    }
    res.status(500).json({
      success: false,
      message: 'Server error while updating product',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Delete a product (must belong to the seller, or admin can delete any)
// @route   DELETE /api/products/:id
// @access  Private (seller or admin)
const deleteProduct = async (req, res) => {
  try {
    // Build query - if admin, can access any product; otherwise must belong to seller
    const query = { _id: req.params.id };
    if (!['admin', 'superadmin'].includes(req.user.role)) {
      query.seller = req.user.id;
    }

    // Check if product exists and user has permission
    const product = await Product.findOne(query);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found or you do not have permission to delete it'
      });
    }

    // Remove product from seller's product list
    const sellerId = ['admin', 'superadmin'].includes(req.user.role) ? product.seller : req.user.id;
    const sellerProfile = await Seller.findOne({ user: sellerId });
    if (sellerProfile) {
      await sellerProfile.removeProduct(product._id);
    }

    // Delete the product
    await product.remove();

    res.json({
      success: true,
      message: 'Product deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting product:', error);
    if (error.kind === 'ObjectId') {
      return res.status(400).json({
        success: false,
        message: 'Invalid product ID format'
      });
    }
    res.status(500).json({
      success: false,
      message: 'Server error while deleting product'
    });
  }
};

// Add the helper methods to Seller model if they don't exist
Seller.prototype.addProduct = async function(productId) {
  if (!this.products.includes(productId)) {
    this.products.push(productId);
    this.totalProducts = this.products.length;
    return this.save();
  }
  return Promise.resolve(this);
};

Seller.prototype.removeProduct = async function(productId) {
  this.products = this.products.filter(id => !id.equals(productId));
  this.totalProducts = this.products.length;
  return this.save();
};

module.exports = {
  createProduct,
  getSellerProducts,
  getProductById,
  updateProduct,
  deleteProduct
};