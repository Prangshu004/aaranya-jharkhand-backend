/**
 * Hotel Owner Routes
 * Routes for hotel owner profile management
 */

const express = require('express');
const router = express.Router();

// Import controller
const hotelOwnerController = require('../controllers/hotelOwnerController');

// Import middleware
const { authenticateToken } = require('../middleware/rbac');
const { authorizeRole } = require('../middleware/rbac');

// Middleware to ensure only hotel owners can access these endpoints
const ensureHotelOwner = (req, res, next) => {
  if (req.user.role !== 'hotelOwner') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Hotel owner role required.'
    });
  }
  next();
};

// Create or update hotel owner profile
router.post('/profile', 
  authenticateToken, 
  ensureHotelOwner,
  hotelOwnerController.createOrUpdateProfile
);

// Get hotel owner profile
router.get('/profile', 
  authenticateToken, 
  ensureHotelOwner,
  hotelOwnerController.getProfile
);

// Update hotel owner profile
router.put('/profile', 
  authenticateToken, 
  ensureHotelOwner,
  hotelOwnerController.updateProfile
);

module.exports = router;