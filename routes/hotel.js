/**
 * Hotel Routes
 * Routes for hotel management with role-based access control
 */

const express = require('express');
const router = express.Router();

// Import controller
const hotelController = require('../controllers/hotelController');

// Import middleware
const { authenticateToken, authorizeRole } = require('../middleware/rbac');

// Public routes
// Get all verified hotels
router.get('/', hotelController.getAllHotels);

// Get hotel by ID
router.get('/:id', hotelController.getHotelById);

// Search hotels
router.get('/search/:query', hotelController.searchHotels);

// Get hotels by city
router.get('/city/:city', hotelController.getHotelsByCity);

// Get nearby hotels (requires coordinates)
router.get('/nearby/:longitude/:latitude', hotelController.getNearbyHotels);

// Protected routes (hotelOwner and admin only)
// Create new hotel
router.post('/', 
  authenticateToken, 
  authorizeRole(['hotelOwner', 'admin']), 
  hotelController.createHotel
);

// Update hotel (owner or admin only)
router.put('/:id', 
  authenticateToken, 
  authorizeRole(['hotelOwner', 'admin']), 
  hotelController.updateHotel
);

// Delete hotel (owner or admin only)
router.delete('/:id', 
  authenticateToken, 
  authorizeRole(['hotelOwner', 'admin']), 
  hotelController.deleteHotel
);

// Get owner's hotels
router.get('/owner/my-hotels', 
  authenticateToken, 
  authorizeRole(['hotelOwner', 'admin']), 
  hotelController.getMyHotels
);

// Verify hotel (admin only)
router.patch('/:id/verify', 
  authenticateToken, 
  authorizeRole(['admin']), 
  hotelController.verifyHotel
);

// Approve/reject hotel review (owner or admin)
router.patch('/:hotelId/reviews/:reviewId/status', 
  authenticateToken, 
  authorizeRole(['hotelOwner', 'admin']), 
  hotelController.updateReviewStatus
);

module.exports = router;