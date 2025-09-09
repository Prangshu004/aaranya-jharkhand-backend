/**
 * Authentication Routes
 * Handles all authentication-related endpoints
 */

const express = require('express');
const router = express.Router();

// Controllers
const authController = require('../controllers/authController');

// Middleware
const { authenticate, authorize } = require('../middleware/auth');
const { query } = require('express-validator');
const { 
  validateUserRegistration, 
  validateUserLogin, 
  validatePasswordChange,
  validateProfileUpdate,
  handleValidationErrors,
  
} = require('../middleware/validation');
const { 
  authLimiter, 
  passwordResetLimiter,
  preventSQLInjection,
  preventNoSQLInjection,
  preventXSS 
} = require('../middleware/security');

// Passport strategies
const { 
  authenticateLocal,
  authenticateGoogle,
  googleCallback,
  authenticateFacebook,
  facebookCallback 
} = require('../config/passport');

// Apply security middleware to all routes
router.use(preventSQLInjection);
router.use(preventNoSQLInjection);
router.use(preventXSS);

/**
 * @route   POST /api/auth/register
 * @desc    Register a new user
 * @access  Public
 */
router.post('/register', 
  authLimiter,
  validateUserRegistration,
  authController.register
);

/**
 * @route   POST /api/auth/login
 * @desc    Login user
 * @access  Public
 */
router.post('/login',
  authLimiter,
  validateUserLogin,
  authenticateLocal,
  authController.login
);

/**
 * @route   POST /api/auth/logout
 * @desc    Logout user
 * @access  Private
 */
router.post('/logout',
  authenticate,
  authController.logout
);

/**
 * @route   GET /api/auth/profile
 * @desc    Get current user profile
 * @access  Private
 */
router.get('/profile',
  authenticate,
  authController.getProfile
);

/**
 * @route   PUT /api/auth/profile
 * @desc    Update user profile
 * @access  Private
 */
router.put('/profile',
  authenticate,
  validateProfileUpdate,
  authController.updateProfile
);

/**
 * @route   POST /api/auth/change-password
 * @desc    Change user password
 * @access  Private
 */
router.post('/change-password',
  authenticate,
  authLimiter,
  validatePasswordChange,
  authController.changePassword
);

/**
 * @route   POST /api/auth/forgot-password
 * @desc    Request password reset
 * @access  Public
 */
router.post('/forgot-password',
  passwordResetLimiter,
  [
    require('express-validator').body('email')
      .isEmail()
      .normalizeEmail()
      .withMessage('Please provide a valid email address'),
    handleValidationErrors
  ],
  authController.requestPasswordReset
);

/**
 * @route   POST /api/auth/reset-password
 * @desc    Reset password with token
 * @access  Public
 */
router.post('/reset-password',
  passwordResetLimiter,
  [
    require('express-validator').body('token')
      .notEmpty()
      .withMessage('Reset token is required'),
    require('express-validator').body('password')
      .isLength({ min: 8, max: 128 })
      .withMessage('Password must be between 8 and 128 characters')
      .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
      .withMessage('Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character'),
    handleValidationErrors
  ],
  authController.resetPassword
);

/**
 * @route   GET /api/auth/verify-email/:token
 * @desc    Verify email address
 * @access  Public
 */
router.get('/verify-email/:token',
  [
    require('express-validator').param('token')
      .notEmpty()
      .withMessage('Verification token is required'),
    handleValidationErrors
  ],
  authController.verifyEmail
);

/**
 * @route   POST /api/auth/refresh-token
 * @desc    Refresh access token
 * @access  Public
 */
router.post('/refresh-token',
  [
    require('express-validator').body('refreshToken')
      .notEmpty()
      .withMessage('Refresh token is required'),
    handleValidationErrors
  ],
  authController.refreshToken
);

// ═══════════════════════════════════════════════════════════════════════
// OAuth Routes
// ═══════════════════════════════════════════════════════════════════════

/**
 * @route   GET /api/auth/google
 * @desc    Initiate Google OAuth
 * @access  Public
 */
router.get('/google',
  authenticateGoogle
);

/**
 * @route   GET /api/auth/google/callback
 * @desc    Google OAuth callback
 * @access  Public
 */
router.get('/google/callback',
  googleCallback,
  authController.googleCallback
);

/**
 * @route   GET /api/auth/facebook
 * @desc    Initiate Facebook OAuth
 * @access  Public
 */
router.get('/facebook',
  authenticateFacebook
);

/**
 * @route   GET /api/auth/facebook/callback
 * @desc    Facebook OAuth callback
 * @access  Public
 */
router.get('/facebook/callback',
  facebookCallback,
  authController.facebookCallback
);

// ═══════════════════════════════════════════════════════════════════════
// Admin Routes
// ═══════════════════════════════════════════════════════════════════════

/**
 * @route   GET /api/auth/users
 * @desc    Get all users (Admin only)
 * @access  Private/Admin
 */
router.get('/users',
  authenticate,
  authorize('admin', 'superadmin'),
  [
    query('page').optional().isInt({ min: 1 }).toInt(),
    query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
    query('role').optional().escape(),
    query('isActive').optional().isBoolean(),
    query('search').optional().escape(),
    handleValidationErrors
  ],
  async (req, res) => {
    try {
      const { page = 1, limit = 20, role, isActive, search } = req.query;
      
      // Build query
      const query = {};
      if (role) query.role = role;
      if (isActive !== undefined) query.isActive = isActive === 'true';
      if (search) {
        query.$or = [
          { name: { $regex: search, $options: 'i' } },
          { email: { $regex: search, $options: 'i' } }
        ];
      }

      const users = await require('../models/User')
        .find(query)
        .select('-passwordHash -verificationToken -passwordResetToken')
        .limit(limit * 1)
        .skip((page - 1) * limit)
        .sort({ createdAt: -1 });

      const total = await require('../models/User').countDocuments(query);

      res.json({
        success: true,
        data: {
          users,
          pagination: {
            current: page,
            pages: Math.ceil(total / limit),
            total
          }
        }
      });

    } catch (error) {
      console.error('Get users error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch users'
      });
    }
  }
);

/**
 * @route   PUT /api/auth/users/:id/status
 * @desc    Update user status (Admin only)
 * @access  Private/Admin
 */
router.put('/users/:id/status',
  authenticate,
  authorize('admin', 'superadmin'),
  [
    require('express-validator').param('id')
      .isMongoId()
      .withMessage('Invalid user ID'),
    require('express-validator').body('isActive')
      .isBoolean()
      .withMessage('isActive must be a boolean'),
    require('express-validator').body('reason')
      .optional()
      .isLength({ max: 500 })
      .withMessage('Reason cannot exceed 500 characters'),
    handleValidationErrors
  ],
  async (req, res) => {
    try {
      const { id } = req.params;
      const { isActive, reason } = req.body;

      const user = await require('../models/User').findById(id);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      // Prevent deactivating superadmin
      if (user.role === 'superadmin' && !isActive) {
        return res.status(403).json({
          success: false,
          message: 'Cannot deactivate superadmin account'
        });
      }

      user.isActive = isActive;
      await user.save();

      // Log admin action
      if (req.adminProfile) {
        await req.adminProfile.logActivity(
          isActive ? 'user-activated' : 'user-deactivated',
          'User',
          user._id,
          reason || `User ${isActive ? 'activated' : 'deactivated'} by admin`,
          req.ip,
          req.get('User-Agent')
        );
      }

      res.json({
        success: true,
        message: `User ${isActive ? 'activated' : 'deactivated'} successfully`
      });

    } catch (error) {
      console.error('Update user status error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to update user status'
      });
    }
  }
);

/**
 * @route   GET /api/auth/stats
 * @desc    Get authentication statistics (Admin only)
 * @access  Private/Admin
 */
router.get('/stats',
  authenticate,
  authorize('admin', 'superadmin'),
  async (req, res) => {
    try {
      const User = require('../models/User');
      
      const stats = await User.aggregate([
        {
          $group: {
            _id: '$role',
            count: { $sum: 1 },
            active: { $sum: { $cond: ['$isActive', 1, 0] } },
            verified: { $sum: { $cond: ['$isVerified', 1, 0] } }
          }
        }
      ]);

      const totalUsers = await User.countDocuments();
      const activeUsers = await User.countDocuments({ isActive: true });
      const verifiedUsers = await User.countDocuments({ isVerified: true });
      const recentUsers = await User.countDocuments({
        createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) }
      });

      res.json({
        success: true,
        data: {
          overview: {
            total: totalUsers,
            active: activeUsers,
            verified: verifiedUsers,
            recent: recentUsers
          },
          byRole: stats
        }
      });

    } catch (error) {
      console.error('Get auth stats error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch authentication statistics'
      });
    }
  }
);

module.exports = router;