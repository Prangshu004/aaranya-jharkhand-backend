/**
 * Input Validation Middleware
 * Comprehensive validation for all user inputs to prevent injection attacks
 */

const { body, param, query, validationResult } = require('express-validator');
const mongoose = require('mongoose');
const { 
  JHARKHAND_CITIES, 
  GROUP_SIZE_RANGES, 
  TRIP_STYLES,
  INTERESTS,
  BUDGET_CATEGORIES,
  PREFERRED_STAYS,
  getCitiesByIds, 
  getGroupSizeRange, 
  getTripStyle,
  getInterestsByIds,
  getBudgetCategory,
  getPreferredStaysByIds,
  calculateDays 
} = require('../config/cities');



/**
 * Handle validation errors
 */
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map(error => ({
        field: error.path,
        message: error.msg,
        value: error.value
      }))
    });
  }
  
  next();
};

/**
 * Common validation rules
 */
const commonValidations = {
  // Email validation
  email: body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email address')
    .isLength({ max: 100 })
    .withMessage('Email cannot exceed 100 characters'),

  // Password validation
  password: body('password')
    .isLength({ min: 8, max: 128 })
    .withMessage('Password must be between 8 and 128 characters')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
    .withMessage('Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character'),

  // Name validation
  name: body('name')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Name must be between 2 and 50 characters')
    .matches(/^[a-zA-Z\s'-]+$/)
    .withMessage('Name can only contain letters, spaces, hyphens, and apostrophes'),

  // Phone validation
  phone: body('phone')
    .optional()
    .matches(/^\+?[\d\s-()]{10,15}$/)
    .withMessage('Please provide a valid phone number'),

  // MongoDB ObjectId validation
  objectId: (field) => param(field)
    .custom((value) => {
      if (!mongoose.Types.ObjectId.isValid(value)) {
        throw new Error('Invalid ID format');
      }
      return true;
    }),

  // Sanitize HTML content
  sanitizeHtml: (field) => body(field)
    .trim()
    .escape()
    .withMessage('Invalid content detected'),

  // Price validation
  price: body('price')
    .isFloat({ min: 0, max: 999999 })
    .withMessage('Price must be a positive number less than 999,999'),

  // Rating validation
  rating: body('rating')
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be between 1 and 5'),

  // Date validation
  date: (field) => body(field)
    .isISO8601()
    .toDate()
    .withMessage('Please provide a valid date'),

  // Enum validation
  enum: (field, values) => body(field)
    .isIn(values)
    .withMessage(`${field} must be one of: ${values.join(', ')}`),

  // Text length validation
  text: (field, min = 1, max = 1000) => body(field)
    .trim()
    .isLength({ min, max })
    .withMessage(`${field} must be between ${min} and ${max} characters`)
    .escape(),

  // URL validation
  url: (field) => body(field)
    .optional()
    .isURL()
    .withMessage('Please provide a valid URL'),

  // Coordinates validation
  coordinates: body('coordinates')
    .isArray({ min: 2, max: 2 })
    .withMessage('Coordinates must be an array of [longitude, latitude]')
    .custom((value) => {
      const [lng, lat] = value;
      if (typeof lng !== 'number' || typeof lat !== 'number') {
        throw new Error('Coordinates must be numbers');
      }
      if (lng < -180 || lng > 180) {
        throw new Error('Longitude must be between -180 and 180');
      }
      if (lat < -90 || lat > 90) {
        throw new Error('Latitude must be between -90 and 90');
      }
      return true;
    })
};

/**
 * User registration validation
 */
const validateUserRegistration = [
  commonValidations.name,
  commonValidations.email,
  commonValidations.password,
  commonValidations.phone,
  body('role')
    .optional()
    .isIn(['user', 'hotelOwner', 'seller', 'touristGuide'])
    .withMessage('Invalid role specified'),
  handleValidationErrors
];

/**
 * User login validation
 */
const validateUserLogin = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email address'),
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
  handleValidationErrors
];

/**
 * Password change validation
 */
const validatePasswordChange = [
  body('currentPassword')
    .notEmpty()
    .withMessage('Current password is required'),
  commonValidations.password.withMessage('New password must meet security requirements'),
  body('confirmPassword')
    .custom((value, { req }) => {
      if (value !== req.body.password) {
        throw new Error('Password confirmation does not match');
      }
      return true;
    }),
  handleValidationErrors
];

/**
 * Profile update validation
 */
const validateProfileUpdate = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Name must be between 2 and 50 characters')
    .matches(/^[a-zA-Z\s'-]+$/)
    .withMessage('Name can only contain letters, spaces, hyphens, and apostrophes'),
  body('phone')
    .optional()
    .matches(/^\+?[\d\s-()]{10,15}$/)
    .withMessage('Please provide a valid phone number'),
  body('preferredLanguage')
    .optional()
    .isIn(['en', 'hi', 'es', 'fr', 'de', 'it', 'pt', 'ru', 'ja', 'ko', 'zh'])
    .withMessage('Invalid language selection'),
  handleValidationErrors
];

/**
 * Product validation
 */
const validateProduct = [
  body('name')
    .trim()
    .isLength({ min: 3, max: 100 })
    .withMessage('Product name must be between 3 and 100 characters')
    .escape(),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 2000 })
    .withMessage('Description cannot exceed 2000 characters')
    .escape(),
  body('category')
    .isIn([
      'handicraft', 'homestay', 'eco-tour', 'local-food',
      'cultural-experience', 'adventure-activity', 'transportation',
      'equipment-rental', 'other'
    ])
    .withMessage('Invalid product category'),
  commonValidations.price,
  body('stock')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Stock must be a non-negative integer'),
  body('images')
    .optional()
    .isArray()
    .withMessage('Images must be an array')
    .custom((images) => {
      if (images.length > 10) {
        throw new Error('Maximum 10 images allowed');
      }
      return true;
    }),
  body('tags')
    .optional()
    .isArray()
    .withMessage('Tags must be an array')
    .custom((tags) => {
      if (tags.length > 20) {
        throw new Error('Maximum 20 tags allowed');
      }
      return true;
    }),
  handleValidationErrors
];

/**
 * Hotel validation
 */
const validateHotel = [
  body('name')
    .trim()
    .isLength({ min: 3, max: 100 })
    .withMessage('Hotel name must be between 3 and 100 characters')
    .escape(),
  body('address')
    .trim()
    .isLength({ min: 10, max: 200 })
    .withMessage('Address must be between 10 and 200 characters')
    .escape(),
  body('city')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('City must be between 2 and 50 characters')
    .escape(),
  body('state')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('State must be between 2 and 50 characters')
    .escape(),
  body('pincode')
    .matches(/^\d{6}$/)
    .withMessage('Please provide a valid 6-digit pincode'),
  commonValidations.coordinates,
  body('contact.phone')
    .matches(/^\+?[\d\s-()]{10,15}$/)
    .withMessage('Please provide a valid phone number'),
  body('contact.email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email address'),
  handleValidationErrors
];

/**
 * Booking validation
 */
const validateBooking = [
  body('serviceType')
    .isIn(['hotel', 'guide', 'event', 'homestay', 'product'])
    .withMessage('Invalid service type'),
  commonValidations.objectId('serviceId'),
  body('checkInDate')
    .optional()
    .isISO8601()
    .toDate()
    .custom((value) => {
      if (value < new Date()) {
        throw new Error('Check-in date cannot be in the past');
      }
      return true;
    }),
  body('checkOutDate')
    .optional()
    .isISO8601()
    .toDate()
    .custom((value, { req }) => {
      if (req.body.checkInDate && value <= new Date(req.body.checkInDate)) {
        throw new Error('Check-out date must be after check-in date');
      }
      return true;
    }),
  body('numberOfGuests')
    .isInt({ min: 1, max: 20 })
    .withMessage('Number of guests must be between 1 and 20'),
  body('totalPrice')
    .isFloat({ min: 0 })
    .withMessage('Total price must be a positive number'),
  handleValidationErrors
];

/**
 * Review validation
 */
const validateReview = [
  commonValidations.rating,
  body('comment')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Comment cannot exceed 500 characters')
    .escape(),
  handleValidationErrors
];

/**
 * Search validation
 */
const validateSearch = [
  query('q')
    .optional()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Search query must be between 1 and 100 characters')
    .escape(),
  query('category')
    .optional()
    .trim()
    .escape(),
  query('minPrice')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Minimum price must be a positive number'),
  query('maxPrice')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Maximum price must be a positive number'),
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  handleValidationErrors
];

/**
 * Admin action validation
 */
const validateAdminAction = [
  body('action')
    .isIn([
      'approve', 'reject', 'ban', 'unban', 'delete',
      'verify', 'suspend', 'activate'
    ])
    .withMessage('Invalid admin action'),
  body('reason')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Reason cannot exceed 500 characters')
    .escape(),
  handleValidationErrors
];

/**
 * Pagination validation
 */
const validatePagination = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer')
    .toInt(),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100')
    .toInt(),
  query('sort')
    .optional()
    .trim()
    .escape(),
  handleValidationErrors
];

/**
 * File upload validation
 */
const validateFileUpload = (req, res, next) => {
  if (!req.file && !req.files) {
    return res.status(400).json({
      success: false,
      message: 'No file uploaded'
    });
  }

  const file = req.file || req.files[0];
  const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'application/pdf'];
  const maxSize = 5 * 1024 * 1024; // 5MB

  if (!allowedTypes.includes(file.mimetype)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid file type. Only JPEG, PNG, GIF, WebP, and PDF files are allowed.'
    });
  }

  if (file.size > maxSize) {
    return res.status(400).json({
      success: false,
      message: 'File size too large. Maximum size is 5MB.'
    });
  }

  next();
};


function validateItineraryRequest(req, res, next) {
  const { 
      cityIds, 
      startDate, 
      endDate, 
      interests, 
      budget, 
      groupSizeRange,
      tripStyle,
      preferredStays,
      specialRequirements
  } = req.body;

  // Validate required fields
  if (!cityIds || !Array.isArray(cityIds) || cityIds.length === 0) {
      return res.status(400).json({
          success: false,
          error: 'City IDs are required and must be a non-empty array'
      });
  }

  // Validate each city ID
  for (const cityId of cityIds) {
      const id = parseInt(cityId);
      if (isNaN(id) || !JHARKHAND_CITIES[id]) {
          return res.status(400).json({
              success: false,
              error: `Invalid city ID: ${cityId}. Must be a number between 1-24.`
          });
      }
  }

  // Validate start date
  if (!startDate || typeof startDate !== 'string') {
      return res.status(400).json({
          success: false,
          error: 'Start date is required and must be a string (YYYY-MM-DD format)'
      });
  }

  // Validate end date
  if (!endDate || typeof endDate !== 'string') {
      return res.status(400).json({
          success: false,
          error: 'End date is required and must be a string (YYYY-MM-DD format)'
      });
  }

  // Validate date format (ISO format YYYY-MM-DD)
  const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
  if (!dateRegex.test(startDate)) {
      return res.status(400).json({
          success: false,
          error: 'Start date must be in YYYY-MM-DD format'
      });
  }

  if (!dateRegex.test(endDate)) {
      return res.status(400).json({
          success: false,
          error: 'End date must be in YYYY-MM-DD format'
      });
  }

  // Validate date range
  const start = new Date(startDate);
  const end = new Date(endDate);
  
  if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      return res.status(400).json({
          success: false,
          error: 'Invalid date format. Please use valid dates in YYYY-MM-DD format'
      });
  }

  if (start >= end) {
      return res.status(400).json({
          success: false,
          error: 'End date must be after start date'
      });
  }

  // Calculate and validate duration
  const days = calculateDays(startDate, endDate);
  if (days > 30) {
      return res.status(400).json({
          success: false,
          error: 'Journey duration cannot exceed 30 days'
      });
  }

  if (days < 1) {
      return res.status(400).json({
          success: false,
          error: 'Journey must be at least 1 day'
      });
  }

  // Validate interests (now using IDs)
  if (!interests || !Array.isArray(interests) || interests.length === 0) {
      return res.status(400).json({
          success: false,
          error: 'Interest IDs are required and must be a non-empty array'
      });
  }

  // Validate each interest ID
  for (const interestId of interests) {
      const id = parseInt(interestId);
      if (isNaN(id) || !INTERESTS[id]) {
          return res.status(400).json({
              success: false,
              error: `Invalid interest ID: ${interestId}. Must be a number between 1-8.`
          });
      }
  }

  // Validate budget (now using ID)
  const budgetId = parseInt(budget);
  if (isNaN(budgetId) || !BUDGET_CATEGORIES[budgetId]) {
      return res.status(400).json({
          success: false,
          error: 'Invalid budget category. Must be 1-4 (1: Forest Explorer, 2: Heritage Traveller, 3: Luxury Explorer, 4: Elite Aranya)'
      });
  }

  // Validate trip style (required)
  if (!tripStyle) {
      return res.status(400).json({
          success: false,
          error: 'Trip style is required'
      });
  }

  const tripStyleId = parseInt(tripStyle);
  if (isNaN(tripStyleId) || !TRIP_STYLES[tripStyleId]) {
      return res.status(400).json({
          success: false,
          error: 'Invalid trip style. Must be 1-4 (1: Guided Journey, 2: Independent Exploration, 3: Signature Experience, 4: Premium Adventure)'
      });
  }

  // Validate preferred stays (required)
  if (!preferredStays || !Array.isArray(preferredStays) || preferredStays.length === 0) {
      return res.status(400).json({
          success: false,
          error: 'Preferred stay IDs are required and must be a non-empty array'
      });
  }

  // Validate each preferred stay ID
  for (const stayId of preferredStays) {
      const id = parseInt(stayId);
      if (isNaN(id) || !PREFERRED_STAYS[id]) {
          return res.status(400).json({
              success: false,
              error: `Invalid preferred stay ID: ${stayId}. Must be a number between 1-7.`
          });
      }
  }

  // Validate special requirements (optional)
  if (specialRequirements && typeof specialRequirements !== 'string') {
      return res.status(400).json({
          success: false,
          error: 'Special requirements must be a string'
      });
  }

  // Validate group size range
  const groupSizeRangeId = parseInt(groupSizeRange);
  if (isNaN(groupSizeRangeId) || !GROUP_SIZE_RANGES[groupSizeRangeId]) {
      return res.status(400).json({
          success: false,
          error: 'Invalid group size range. Must be 1-5 (1: Solo, 2: Couple, 3: Small Group, 4: Medium Group, 5: Large Group)'
      });
  }

  // Add calculated and resolved data to request
  req.body.calculatedDays = days;
  req.body.resolvedCities = getCitiesByIds(cityIds);
  req.body.groupInfo = getGroupSizeRange(groupSizeRangeId);
  req.body.tripStyleInfo = getTripStyle(tripStyleId);
  req.body.resolvedInterests = getInterestsByIds(interests);
  req.body.budgetInfo = getBudgetCategory(budgetId);
  req.body.resolvedStays = getPreferredStaysByIds(preferredStays);

  next();
}


module.exports = {
  handleValidationErrors,
  commonValidations,
  validateUserRegistration,
  validateUserLogin,
  validatePasswordChange,
  validateProfileUpdate,
  validateProduct,
  validateHotel,
  validateBooking,
  validateReview,
  validateSearch,
  validateAdminAction,
  validatePagination,
  validateFileUpload,
  validateItineraryRequest
};