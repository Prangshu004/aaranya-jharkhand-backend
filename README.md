# Aaranya Jharkhand Backend

A comprehensive tourism and ecommerce platform showcasing Jharkhand's rich tribal culture, handicrafts, eco-tourism, and local experiences. Built with Node.js, Express, MongoDB, and JWT authentication with OAuth support.

## 🚀 Features

### Authentication & Security
- **JWT-based authentication** with refresh tokens
- **OAuth integration** (Google & Facebook)
- **Role-based access control** (RBAC)
- **Rate limiting** and brute force protection
- **Input validation** and sanitization
- **SQL injection** and **XSS prevention**
- **Secure password hashing** with bcrypt
- **Account lockout** after failed attempts

### User Roles
- **User**: Regular users who can book services and buy products
- **Hotel Owner**: Manage hotels and receive bookings
- **Seller**: Sell products on the marketplace
- **Tourist Guide**: Offer guide services
- **Admin**: Administrative privileges with granular permissions
- **Super Admin**: Full system access

### Core Functionality
- **Itinerary Planning** with AI-powered suggestions
- **Hotel Booking System** with availability management
- **Marketplace** for local products and services
- **Review and Rating System**
- **Shopping Cart** functionality
- **Booking Management** with payment tracking
- **Analytics Dashboard** for admins

## 🛠️ Technology Stack

- **Backend**: Node.js, Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT, Passport.js (Local, Google, Facebook)
- **Security**: Helmet, express-rate-limit, express-validator
- **AI Integration**: Google Gemini API for itinerary generation
- **Documentation**: Comprehensive API docs

## 📋 Prerequisites

- Node.js (v16 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn package manager

## 🚀 Quick Start

### 1. Clone and Install

```bash
# Navigate to the project directory
cd "aaranya-jharkhand-back"

# Install dependencies
npm install
```

### 2. Environment Setup

The `.env` file is already configured with default values. **Important**: Update the following before production:

```env
# Update these values for security
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_REFRESH_SECRET=your-super-secret-refresh-jwt-key-change-this-in-production
SESSION_SECRET=your-super-secret-session-key-change-this-in-production

# Add your OAuth credentials
GOOGLE_CLIENT_ID=your-google-client-id-here
GOOGLE_CLIENT_SECRET=your-google-client-secret-here
FACEBOOK_APP_ID=your-facebook-app-id-here
FACEBOOK_APP_SECRET=your-facebook-app-secret-here

 to mong# MongoDB Atlas Configuration (already configured)
MONGODB_URI=your-mongodb-connection-string

# Or use separate credentials (more secure)
MONGODB_USERNAME=prangshudas
MONGODB_PASSWORD=aaranaya-jharkhand-superadmin
MONGODB_CLUSTER=aaranya-jharkhand.hbxzosf.mongodb.net
MONGODB_DATABASE=aaranya-jharkhand
```

### 3. Database Setup

```bash
# Start MongoDB (if not running)
# Using Docker:
docker run -d -p 27017:27017 --name mongodb mongo:latest

# Or start local MongoDB service:
sudo systemctl start mongod

# Initialize database with superadmin user
npm run setup

# Or initialize with sample data
npm run setup:samples
```

### 4. Start the Server

```bash
# Development mode (with auto-reload)
npm run dev

# Production mode
npm start
```

The server will start on `http://localhost:5000`

## 📚 API Documentation

Once the server is running, access the comprehensive API documentation at:
- **Interactive Docs**: `http://localhost:5000/api/docs`
- **Health Check**: `http://localhost:5000/health`

## 🔐 Default Credentials

After running the setup, you can use these default credentials:

### Super Admin
- **Email**: `superadmin@aaranya-jharkhand.com`
- **Password**: `SuperAdmin123!`

### Sample Users (if created with `--samples`)
- **User**: `user@example.com` / `User123!`
- **Hotel Owner**: `hotelowner@example.com` / `HotelOwner123!`
- **Seller**: `seller@example.com` / `Seller123!`
- **Tourist Guide**: `guide@example.com` / `Guide123!`

⚠️ **Important**: Change these passwords after first login!

## 🧪 Testing the API

### Using curl

```bash
# Register a new user
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "SecurePass123!",
    "role": "user"
  }'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "SecurePass123!"
  }'

# Generate itinerary (with token)
curl -X POST http://localhost:5000/api/itinerary/generate \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "destination": "Paris, France",
    "duration": 5,
    "budget": "medium",
    "interests": ["culture", "food", "history"]
  }'
```

### Using Postman

1. Import the API collection (if available)
2. Set the base URL to `http://localhost:5000/api`
3. Use Bearer token authentication for protected routes

## 🏗️ Project Structure

```
Itinerary/
├── config/
│   ├── database.js          # MongoDB connection
│   └── passport.js          # Passport strategies
├── controllers/
│   └── authController.js    # Authentication logic
├── middleware/
│   ├── auth.js             # JWT authentication
│   ├── security.js         # Security middleware
│   └── validation.js       # Input validation
├── models/
│   ├── User.js             # User model
│   ├── Product.js          # Product model
│   ├── Booking.js          # Booking model
│   ├── Hotel.js            # Hotel model
│   ├── HotelOwner.js       # Hotel owner profile
│   ├── Seller.js           # Seller profile
│   ├── TouristGuide.js     # Tourist guide profile
│   └── Admin.js            # Admin profile
├── routes/
│   ├── auth.js             # Authentication routes
│   └── itinerary.js        # Itinerary routes
├── utils/
│   └── jwt.js              # JWT utilities
├── .env                    # Environment variables
├── server.js               # Main server file
├── setup.js                # Database setup script
└── API_DOCUMENTATION.md    # Detailed API docs
```

## 🔧 Available Scripts

```bash
# Start server in development mode
npm run dev

# Start server in production mode
npm start

# Initialize database with superadmin
npm run setup

# Initialize database with sample data
npm run setup:samples

# Reset database (⚠️ Destructive operation)
npm run reset-db
```

## 🛡️ Security Features

### Authentication
- JWT tokens with expiration
- Refresh token mechanism
- OAuth integration (Google, Facebook)
- Account lockout after failed attempts
- Password strength requirements

### Input Security
- Request validation and sanitization
- SQL injection prevention
- XSS protection
- NoSQL injection prevention
- File upload validation

### Rate Limiting
- General API: 100 requests/15 minutes
- Auth endpoints: 5 requests/15 minutes
- Password reset: 3 requests/hour
- File uploads: 50 requests/hour

### Headers & CORS
- Security headers with Helmet
- Configurable CORS origins
- CSRF protection via SameSite cookies

## 🔑 OAuth Setup

### Google OAuth
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing
3. Enable Google+ API
4. Create OAuth 2.0 credentials
5. Add authorized redirect URI: `http://localhost:5000/api/auth/google/callback`
6. Update `.env` with client ID and secret

### Facebook OAuth
1. Go to [Facebook Developers](https://developers.facebook.com/)
2. Create a new app
3. Add Facebook Login product
4. Add redirect URI: `http://localhost:5000/api/auth/facebook/callback`
5. Update `.env` with app ID and secret

## 📊 Database Schema

The platform uses MongoDB with the following main collections:
- **users**: User accounts and authentication
- **hotelowners**: Hotel owner profiles
- **sellers**: Seller profiles
- **touristguides**: Tourist guide profiles
- **admins**: Admin profiles
- **products**: Marketplace products
- **hotels**: Hotel listings
- **bookings**: Service bookings

## 🚀 Deployment

### Environment Variables for Production
```env
NODE_ENV=production
MONGODB_URI=mongodb://your-production-db-uri
JWT_SECRET=your-production-jwt-secret
FRONTEND_URL=https://your-frontend-domain.com
ALLOWED_ORIGINS=https://your-frontend-domain.com,https://admin.your-domain.com
```

### Security Checklist
- [ ] Update all default passwords
- [ ] Generate strong JWT secrets
- [ ] Configure proper CORS origins
- [ ] Set up HTTPS/SSL certificates
- [ ] Configure production database with authentication
- [ ] Set up monitoring and logging
- [ ] Configure backup strategies
- [ ] Update rate limiting for production load

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📝 License

This project is licensed under the ISC License.

## 🆘 Support

For issues and questions:
1. Check the API documentation at `/api/docs`
2. Review the server logs for detailed error information
3. Ensure all environment variables are properly configured
4. Verify MongoDB is running and accessible

## 🔄 Updates and Maintenance

- Regularly update dependencies for security patches
- Monitor rate limiting and adjust as needed
- Review and rotate JWT secrets periodically
- Monitor database performance and optimize queries
- Keep OAuth credentials secure and rotate as needed