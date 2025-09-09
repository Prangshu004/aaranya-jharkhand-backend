/**
 * Main Server File
 * Aaranya Jharkhand - Tourism and ecommerce platform with authentication, RBAC, and security
 */

const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const cookieParser = require('cookie-parser');
const path = require('path');

// Load environment variables
dotenv.config();

// Import configurations
const connectDB = require('./config/database');
const { initializePassport } = require('./config/passport');

// Import middleware
const { 
  generalLimiter, 
  securityHeaders, 
  corsOptions, 
  securityLogger,
  limitRequestSize 
} = require('./middleware/security');

// Import routes
const authRoutes = require('./routes/auth');
const itineraryRoutes = require('./routes/itinerary');
const hotelRoutes = require('./routes/hotel');
const hotelOwnerRoutes = require('./routes/hotelOwner');
const sellerRoutes = require('./routes/seller');
const productRoutes = require('./routes/product');
const publicProductRoutes = require('./routes/publicProduct');

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 5000;

// Connect to database
connectDB();

// Trust proxy (for rate limiting and IP detection)
app.set('trust proxy', 1);

// Security middleware (apply early)
app.use(securityHeaders);
app.use(securityLogger);
app.use(limitRequestSize);

// CORS configuration
app.use(cors(corsOptions));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Cookie parser
app.use(cookieParser());

// Initialize Passport
initializePassport(app);

// Rate limiting
app.use(generalLimiter);

// Health check endpoint (before rate limiting)
app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Server is healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/itinerary', itineraryRoutes);
app.use('/api/hotels', hotelRoutes);
app.use('/api/hotel-owner', hotelOwnerRoutes);
app.use('/api/seller', sellerRoutes);
app.use('/api/products', productRoutes);
app.use('/api/products/public', publicProductRoutes);

// Root endpoint
app.get('/', (req, res) => {
  res.json({ 
    success: true,
    message: 'Aaranya Jharkhand Backend API is running!',
    project: 'Aaranya Jharkhand - Tourism & Ecommerce Platform',
    version: '1.0.0',
    documentation: '/api/docs',
    endpoints: {
      auth: '/api/auth',
      itinerary: '/api/itinerary'
    }
  });
});

// API documentation endpoint
app.get('/api/docs', (req, res) => {
  res.json({
    success: true,
    message: 'Aaranya Jharkhand API Documentation',
    project: 'Aaranya Jharkhand - Tourism & Ecommerce Platform',
    description: 'Comprehensive platform showcasing Jharkhand\'s rich tribal culture, handicrafts, eco-tourism, and local experiences',
    version: '1.0.0',
    baseUrl: `${req.protocol}://${req.get('host')}`,
    endpoints: {
      authentication: {
        register: 'POST /api/auth/register',
        login: 'POST /api/auth/login',
        logout: 'POST /api/auth/logout',
        profile: 'GET /api/auth/profile',
        updateProfile: 'PUT /api/auth/profile',
        changePassword: 'POST /api/auth/change-password',
        forgotPassword: 'POST /api/auth/forgot-password',
        resetPassword: 'POST /api/auth/reset-password',
        verifyEmail: 'GET /api/auth/verify-email/:token',
        refreshToken: 'POST /api/auth/refresh-token',
        googleAuth: 'GET /api/auth/google',
        facebookAuth: 'GET /api/auth/facebook'
      },
      itinerary: {
        generate: 'POST /api/itinerary/generate',
        // getAll: 'GET /api/itinerary',
        // getById: 'GET /api/itinerary/:id',
        // update: 'PUT /api/itinerary/:id',
        // delete: 'DELETE /api/itinerary/:id'
      },
      hotels: {
        getAll: 'GET /api/hotels',
        getById: 'GET /api/hotels/:id',
        search: 'GET /api/hotels/search/:query',
        getByCity: 'GET /api/hotels/city/:city',
        getNearby: 'GET /api/hotels/nearby/:longitude/:latitude',
        create: 'POST /api/hotels (hotelOwner, admin only)',
        update: 'PUT /api/hotels/:id (hotelOwner, admin only)',
        delete: 'DELETE /api/hotels/:id (hotelOwner, admin only)',
        getMyHotels: 'GET /api/hotels/owner/my-hotels (hotelOwner, admin only)',
        verify: 'PATCH /api/hotels/:id/verify (admin only)',
        updateReviewStatus: 'PATCH /api/hotels/:hotelId/reviews/:reviewId/status (hotelOwner, admin only)'
      },
      hotelOwner: {
        createProfile: 'POST /api/hotel-owner/profile (hotelOwner only)',
        getProfile: 'GET /api/hotel-owner/profile (hotelOwner only)',
        updateProfile: 'PUT /api/hotel-owner/profile (hotelOwner only)'
      },
      seller: {
        createProfile: 'POST /api/seller/profile (seller only)',
        getProfile: 'GET /api/seller/profile (seller or admin - use ?sellerId=ID for admin to view specific seller)',
        updateProfile: 'PUT /api/seller/profile (seller only)',
        createProduct: 'POST /api/products (seller or admin - use sellerId in body for admin to create for specific seller)',
        getProducts: 'GET /api/products (seller or admin - use ?sellerId=ID for admin to view specific seller\'s products)',
        getProduct: 'GET /api/products/:id (seller or admin)',
        updateProduct: 'PUT /api/products/:id (seller or admin)',
        deleteProduct: 'DELETE /api/products/:id (seller or admin)'
      },
      publicProducts: {
        getAll: 'GET /api/products/public',
        search: 'GET /api/products/public/search/:query',
        getByCategory: 'GET /api/products/public/category/:category',
        getNearby: 'GET /api/products/public/nearby/:longitude/:latitude',
        getById: 'GET /api/products/public/:id',
        getBySeller: 'GET /api/products/public/seller/:sellerId',
        getTopRated: 'GET /api/products/public/top-rated',
        getByPriceRange: 'GET /api/products/public/price-range/:min/:max'
      }
    },
    authentication: {
      type: 'Bearer Token',
      header: 'Authorization: Bearer <token>',
      cookie: 'token=<token>',
      note: 'Include JWT token in Authorization header or as httpOnly cookie'
    },
    roles: [
      'user - Regular users who can book services and buy products',
      'hotelOwner - Users who can manage hotels and receive bookings',
      'seller - Users who can sell products on the marketplace',
      'touristGuide - Users who can offer guide services',
      'admin - Users with administrative privileges',
      'superadmin - Users with full system access'
    ],
    security: {
      rateLimiting: 'Applied to all endpoints',
      inputValidation: 'All inputs are validated and sanitized',
      sqlInjectionPrevention: 'Implemented',
      xssPrevention: 'Implemented',
      csrfProtection: 'SameSite cookies',
      passwordHashing: 'bcrypt with salt rounds',
      jwtSecurity: 'Signed with secret, includes expiration'
    }
  });
});

// 404 handler
app.use( (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint not found',
    path: req.originalUrl,
    method: req.method,
    timestamp: new Date().toISOString()
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Global error handler:', err);

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map(e => e.message);
    return res.status(400).json({
      success: false,
      message: 'Validation Error',
      errors
    });
  }

  // Mongoose duplicate key error
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    return res.status(400).json({
      success: false,
      message: `${field} already exists`
    });
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({
      success: false,
      message: 'Invalid token'
    });
  }

  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({
      success: false,
      message: 'Token expired'
    });
  }

  // CORS errors
  if (err.message && err.message.includes('CORS')) {
    return res.status(403).json({
      success: false,
      message: 'CORS policy violation'
    });
  }

  // Rate limiting errors
  if (err.status === 429) {
    return res.status(429).json({
      success: false,
      message: 'Too many requests',
      retryAfter: err.retryAfter
    });
  }

  // Default error response
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && { 
      stack: err.stack,
      error: err 
    })
  });
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('🔄 SIGTERM received. Shutting down gracefully...');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('🔄 SIGINT received. Shutting down gracefully...');
  process.exit(0);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err, promise) => {
  console.error('❌ Unhandled Promise Rejection:', err.message);
  console.error('Shutting down server...');
  process.exit(1);
});

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  console.error('❌ Uncaught Exception:', err.message);
  console.error('Shutting down server...');
  process.exit(1);
});

// Start server
const server = app.listen(PORT, '0.0.0.0', () => {
  console.log('🚀 ═══════════════════════════════════════════════════════════');
  console.log(`🌟 Aaranya Jharkhand Backend Server is running on port ${PORT}`);
  console.log(`🏞️  Tourism & Ecommerce Platform for Jharkhand`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`📚 API Documentation: http://localhost:${PORT}/api/docs`);
  console.log(`🔐 Authentication: JWT with OAuth support`);
  console.log(`🛡️  Security: Rate limiting, input validation, CORS enabled`);
  console.log(`🗄️  Database: MongoDB with Mongoose ODM`);
  
  // Check for required environment variables
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET === 'your-super-secret-jwt-key-change-this-in-production') {
    console.warn('⚠️  JWT_SECRET not properly configured. Please update .env file.');
  }
  
  if (!process.env.MONGODB_URI) {
    console.warn('⚠️  MONGODB_URI not configured. Please update .env file.');
  }
  
  if (!process.env.GEMINI_API_KEY) {
    console.warn('⚠️  GEMINI_API_KEY not configured. Itinerary generation will fail.');
  } else {
    console.log('✅ Gemini API key configured');
  }
  
  console.log('🚀 ═══════════════════════════════════════════════════════════');
});

module.exports = app;