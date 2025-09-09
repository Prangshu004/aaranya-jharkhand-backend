/**
 * Seller Routes
 * Routes for seller profile management
 */

const express = require('express');
const router = express.Router();

// Import controller
const sellerController = require('../controllers/sellerController');

// Import middleware
const { authenticateToken, authorizeRole } = require('../middleware/rbac');

// Create or update seller profile
router.post('/profile', 
  authenticateToken, 
  authorizeRole(['seller']),
  sellerController.createOrUpdateProfile
);

// Get seller profile
router.get('/profile', 
  authenticateToken, 
  authorizeRole(['seller']),
  sellerController.getProfile
);

// Update seller profile
router.put('/profile', 
  authenticateToken, 
  authorizeRole(['seller']),
  sellerController.updateProfile
);

module.exports = router;