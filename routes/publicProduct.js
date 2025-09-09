/**
 * Public Product Routes
 * Routes for public product browsing and viewing
 */

const express = require('express');
const router = express.Router();

// Import controller
const publicProductController = require('../controllers/publicProductController');

// Public routes - no authentication required

// Get all products (with filtering and pagination)
router.get('/', publicProductController.getAllProducts);

// Search products
router.get('/search/:query', publicProductController.searchProducts);

// Get products by category
router.get('/category/:category', publicProductController.getProductsByCategory);

// Get products by location (nearby)
router.get('/nearby/:longitude/:latitude', publicProductController.getNearbyProducts);

// Get a specific product by ID
router.get('/:id', publicProductController.getProductById);

// Get products by seller
router.get('/seller/:sellerId', publicProductController.getProductsBySeller);

// Get top-rated products
router.get('/top-rated', publicProductController.getTopRatedProducts);

// Get products by price range
router.get('/price-range/:min/:max', publicProductController.getProductsByPriceRange);

module.exports = router;