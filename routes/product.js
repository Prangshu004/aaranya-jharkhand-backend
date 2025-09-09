/**
 * Product Routes
 * Routes for product management by sellers
 */

const express = require('express');
const router = express.Router();

// Import controller
const productController = require('../controllers/productController');

// Import middleware
const { authenticateToken, authorizeRole } = require('../middleware/rbac');

// Create a new product
router.post('/', 
  authenticateToken, 
  authorizeRole(['seller']),
  productController.createProduct
);

// Get all products for the authenticated seller
router.get('/', 
  authenticateToken, 
  authorizeRole(['seller']),
  productController.getSellerProducts
);

// Get a specific product by ID (must belong to the seller)
router.get('/:id', 
  authenticateToken, 
  authorizeRole(['seller']),
  productController.getProductById
);

// Update a product (must belong to the seller)
router.put('/:id', 
  authenticateToken, 
  authorizeRole(['seller']),
  productController.updateProduct
);

// Delete a product (must belong to the seller)
router.delete('/:id', 
  authenticateToken, 
  authorizeRole(['seller']),
  productController.deleteProduct
);

module.exports = router;