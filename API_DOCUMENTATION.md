# Aaranya Jharkhand Backend API Documentation

## Overview

Aaranya Jharkhand is a comprehensive tourism and ecommerce platform showcasing Jharkhand's rich tribal culture, handicrafts, eco-tourism, and local experiences. The platform supports multiple user roles and provides secure authentication with JWT and OAuth integration.

## Base URL
```
http://localhost:5000/api
```

## Authentication

The API uses JWT (JSON Web Tokens) for authentication. Tokens can be provided in:
- Authorization header: `Authorization: Bearer <token>`
- HTTP-only cookie: `token=<token>`
- Custom header: `x-auth-token: <token>`

## User Roles

1. **user** - Regular users who can book services and buy products
2. **hotelOwner** - Users who can manage hotels and receive bookings
3. **seller** - Users who can sell products on the marketplace
4. **touristGuide** - Users who can offer guide services
5. **admin** - Users with administrative privileges
6. **superadmin** - Users with full system access

## Security Features

- Rate limiting on all endpoints
- Input validation and sanitization
- SQL injection prevention
- XSS prevention
- CSRF protection via SameSite cookies
- Password hashing with bcrypt
- Secure JWT implementation
- OAuth integration (Google & Facebook)

---

## Authentication Endpoints

### Register User
```http
POST /api/auth/register
```

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "SecurePass123!",
  "phone": "+1234567890",
  "role": "user"
}
```

**Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "user_id",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "user",
      "isVerified": false
    },
    "tokens": {
      "accessToken": "jwt_token",
      "refreshToken": "refresh_token",
      "expiresIn": "7d"
    }
  }
}
```

### Login User
```http
POST /api/auth/login
```

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "SecurePass123!"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "user_id",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "user",
      "isVerified": true
    },
    "tokens": {
      "accessToken": "jwt_token",
      "refreshToken": "refresh_token",
      "expiresIn": "7d"
    }
  }
}
```

### Logout User
```http
POST /api/auth/logout
```
**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
{
  "success": true,
  "message": "Logout successful"
}
```

### Get User Profile
```http
GET /api/auth/profile
```
**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "user_id",
      "name": "John Doe",
      "email": "john@example.com",
      "phone": "+1234567890",
      "role": "user",
      "preferredLanguage": "en",
      "isVerified": true,
      "createdAt": "2024-01-01T00:00:00.000Z"
    },
    "roleProfile": {
      // Role-specific profile data
    }
  }
}
```

### Update User Profile
```http
PUT /api/auth/profile
```
**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "name": "John Smith",
  "phone": "+1234567891",
  "preferredLanguage": "es"
}
```

### Change Password
```http
POST /api/auth/change-password
```
**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "currentPassword": "OldPass123!",
  "password": "NewPass123!",
  "confirmPassword": "NewPass123!"
}
```

### Forgot Password
```http
POST /api/auth/forgot-password
```

**Request Body:**
```json
{
  "email": "john@example.com"
}
```

### Reset Password
```http
POST /api/auth/reset-password
```

**Request Body:**
```json
{
  "token": "reset_token",
  "password": "NewPass123!"
}
```

### Verify Email
```http
GET /api/auth/verify-email/:token
```

### Refresh Token
```http
POST /api/auth/refresh-token
```

**Request Body:**
```json
{
  "refreshToken": "refresh_token"
}
```

### Google OAuth
```http
GET /api/auth/google
```
Redirects to Google OAuth consent screen.

### Facebook OAuth
```http
GET /api/auth/facebook
```
Redirects to Facebook OAuth consent screen.

---

## Admin Endpoints

### Get All Users (Admin Only)
```http
GET /api/auth/users?page=1&limit=20&role=user&search=john
```
**Headers:** `Authorization: Bearer <admin_token>`

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 20, max: 100)
- `role` (optional): Filter by user role
- `isActive` (optional): Filter by active status
- `search` (optional): Search by name or email

### Update User Status (Admin Only)
```http
PUT /api/auth/users/:id/status
```
**Headers:** `Authorization: Bearer <admin_token>`

**Request Body:**
```json
{
  "isActive": false,
  "reason": "Account suspended for policy violation"
}
```

### Get Authentication Statistics (Admin Only)
```http
GET /api/auth/stats
```
**Headers:** `Authorization: Bearer <admin_token>`

**Response:**
```json
{
  "success": true,
  "data": {
    "overview": {
      "total": 1000,
      "active": 950,
      "verified": 800,
      "recent": 50
    },
    "byRole": [
      {
        "_id": "user",
        "count": 800,
        "active": 750,
        "verified": 600
      }
    ]
  }
}
```

---

## Itinerary Endpoints

### Generate Itinerary
```http
POST /api/itinerary/generate
```
**Headers:** `Authorization: Bearer <token>` (optional)

**Request Body:**
```json
{
  "destination": "Paris, France",
  "duration": 5,
  "budget": "medium",
  "interests": ["culture", "food", "history"],
  "travelStyle": "leisure"
}
```

<!-- 
### Get User Itineraries
```http
GET /api/itinerary
```
**Headers:** `Authorization: Bearer <token>`

### Get Itinerary by ID
```http
GET /api/itinerary/:id
```
**Headers:** `Authorization: Bearer <token>`

### Update Itinerary
```http
PUT /api/itinerary/:id
```
**Headers:** `Authorization: Bearer <token>`

### Delete Itinerary
```http
DELETE /api/itinerary/:id
```
**Headers:** `Authorization: Bearer <token>`
-->

---

## Error Responses

All endpoints return errors in the following format:

```json
{
  "success": false,
  "message": "Error description",
  "errors": [
    {
      "field": "email",
      "message": "Please provide a valid email address",
      "value": "invalid-email"
    }
  ]
}
```

### Common HTTP Status Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request (validation errors)
- `401` - Unauthorized (authentication required)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `409` - Conflict (duplicate resource)
- `422` - Unprocessable Entity
- `429` - Too Many Requests (rate limited)
- `500` - Internal Server Error

---

## Rate Limiting

Different endpoints have different rate limits:

- **General endpoints**: 100 requests per 15 minutes
- **Authentication endpoints**: 5 requests per 15 minutes
- **Password reset**: 3 requests per hour
- **File uploads**: 50 requests per hour

Rate limit headers are included in responses:
- `RateLimit-Limit`: Request limit
- `RateLimit-Remaining`: Remaining requests
- `RateLimit-Reset`: Reset time

---

## Data Models

### User Model
```json
{
  "id": "string",
  "name": "string",
  "email": "string",
  "phone": "string",
  "role": "user|hotelOwner|seller|touristGuide|admin|superadmin",
  "authProvider": "local|google|facebook",
  "preferredLanguage": "string",
  "isActive": "boolean",
  "isVerified": "boolean",
  "cart": [
    {
      "product": "product_id",
      "quantity": "number",
      "addedAt": "date"
    }
  ],
  "bookings": ["booking_id"],
  "createdAt": "date",
  "updatedAt": "date"
}
```

### Product Model
```json
{
  "id": "string",
  "seller": "user_id",
  "name": "string",
  "description": "string",
  "category": "string",
  "price": "number",
  "stock": "number",
  "images": ["string"],
  "tags": ["string"],
  "averageRating": "number",
  "totalRatings": "number",
  "reviews": [
    {
      "user": "user_id",
      "rating": "number",
      "comment": "string",
      "createdAt": "date"
    }
  ],
  "isActive": "boolean",
  "isApproved": "boolean",
  "createdAt": "date"
}
```

### Booking Model
```json
{
  "id": "string",
  "user": "user_id",
  "serviceType": "hotel|guide|event|homestay|product",
  "serviceId": "string",
  "checkInDate": "date",
  "checkOutDate": "date",
  "totalPrice": "number",
  "numberOfGuests": "number",
  "status": "pending|confirmed|cancelled|completed",
  "paymentStatus": "pending|paid|refunded",
  "createdAt": "date"
}
```

---

## Environment Variables

Create a `.env` file with the following variables:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database Configuration (MongoDB Atlas - already configured)
MONGODB_URI=your-mongodb-connection-string

# Alternative: Use separate credentials (more secure)
MONGODB_USERNAME=prangshudas
MONGODB_PASSWORD=aaranaya-jharkhand-superadmin
MONGODB_CLUSTER=aaranya-jharkhand.hbxzosf.mongodb.net
MONGODB_DATABASE=aaranya-jharkhand

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRE=7d
JWT_REFRESH_SECRET=your-super-secret-refresh-jwt-key-change-this-in-production
JWT_REFRESH_EXPIRE=30d

# Google OAuth Configuration
GOOGLE_CLIENT_ID=your-google-client-id-here
GOOGLE_CLIENT_SECRET=your-google-client-secret-here

# Facebook OAuth Configuration
FACEBOOK_APP_ID=your-facebook-app-id-here
FACEBOOK_APP_SECRET=your-facebook-app-secret-here

# Session Configuration
SESSION_SECRET=your-super-secret-session-key-change-this-in-production

# API Keys
GEMINI_API_KEY=your-gemini-api-key

# Frontend URL (for CORS and redirects)
FRONTEND_URL=http://localhost:3000

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

---

## Installation and Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Set up environment variables:**
   - Copy the environment variables above to a `.env` file
   - Replace placeholder values with actual credentials

3. **Start MongoDB:**
   ```bash
   # Using Docker
   docker run -d -p 27017:27017 --name mongodb mongo:latest
   
   # Or start local MongoDB service
   sudo systemctl start mongod
   ```

4. **Run the server:**
   ```bash
   # Development mode
   npm run dev
   
   # Production mode
   npm start
   ```

5. **Access the API:**
   - API Base URL: `http://localhost:5000/api`
   - Documentation: `http://localhost:5000/api/docs`
   - Health Check: `http://localhost:5000/health`

---

## Testing

Use tools like Postman, Insomnia, or curl to test the API endpoints. The API includes comprehensive error handling and validation.

Example curl request:
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "SecurePass123!",
    "role": "user"
  }'
```

---

## Security Considerations

1. **Always use HTTPS in production**
2. **Update JWT secrets and use strong, random values**
3. **Configure proper CORS origins**
4. **Set up proper database authentication**
5. **Use environment variables for all sensitive data**
6. **Regularly update dependencies**
7. **Monitor rate limiting and adjust as needed**
8. **Implement proper logging and monitoring**

---

## Support

For issues and questions, please refer to the API documentation endpoint at `/api/docs` or check the server logs for detailed error information.