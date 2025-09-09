/**
 * JWT Utilities
 * Helper functions for JWT token generation and management
 */

const jwt = require('jsonwebtoken');

const crypto = require('crypto');

/**
 * Generate JWT access token
 * @param {Object} payload - Token payload
 * @returns {string} JWT token
 */
const generateAccessToken = (payload) => {
  return jwt.sign(
    payload,
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRE || '7d',
      issuer: 'aaranya-jharkhand',
      audience: 'aaranya-users'
    }
  );
};

/**
 * Generate JWT refresh token
 * @param {Object} payload - Token payload
 * @returns {string} JWT refresh token
 */
const generateRefreshToken = (payload) => {
  return jwt.sign(
    payload,
    process.env.JWT_REFRESH_SECRET,
    {
      expiresIn: process.env.JWT_REFRESH_EXPIRE || '30d',
      issuer: 'aaranya-jharkhand',
      audience: 'aaranya-users'
    }
  );
};

/**
 * Verify JWT access token
 * @param {string} token - JWT token to verify
 * @returns {Object} Decoded token payload
 */
const verifyAccessToken = (token) => {
  try {
    return jwt.verify(token, process.env.JWT_SECRET, {
      issuer: 'aaranya-jharkhand',
      audience: 'aaranya-users'
    });
  } catch (error) {
    throw new Error(`Invalid access token: ${error.message}`);
  }
};

/**
 * Verify JWT refresh token
 * @param {string} token - JWT refresh token to verify
 * @returns {Object} Decoded token payload
 */
const verifyRefreshToken = (token) => {
  try {
    return jwt.verify(token, process.env.JWT_REFRESH_SECRET, {
      issuer: 'aaranya-jharkhand',
      audience: 'aaranya-users'
    });
  } catch (error) {
    throw new Error(`Invalid refresh token: ${error.message}`);
  }
};

/**
 * Generate token pair (access + refresh)
 * @param {Object} user - User object
 * @returns {Object} Token pair
 */
const generateTokenPair = (user) => {
  const payload = {
    id: user._id,
    email: user.email,
    role: user.role,
    name: user.name
  };

  const accessToken = generateAccessToken(payload);
  const refreshToken = generateRefreshToken({ id: user._id });

  return {
    accessToken,
    refreshToken,
    expiresIn: process.env.JWT_EXPIRE || '7d'
  };
};

/**
 * Generate secure random token for email verification, password reset, etc.
 * @param {number} length - Token length in bytes (default: 32)
 * @returns {string} Random hex token
 */
const generateSecureToken = (length = 32) => {
  return crypto.randomBytes(length).toString('hex');
};

/**
 * Generate email verification token
 * @param {string} userId - User ID
 * @param {string} email - User email
 * @returns {string} Verification token
 */
const generateEmailVerificationToken = (userId, email) => {
  const payload = {
    id: userId,
    email: email,
    type: 'email_verification'
  };

  return jwt.sign(
    payload,
    process.env.JWT_SECRET,
    {
      expiresIn: '24h',
      issuer: 'aaranya-jharkhand',
      audience: 'email-verification'
    }
  );
};

/**
 * Generate password reset token
 * @param {string} userId - User ID
 * @param {string} email - User email
 * @returns {string} Password reset token
 */
const generatePasswordResetToken = (userId, email) => {
  const payload = {
    id: userId,
    email: email,
    type: 'password_reset'
  };

  return jwt.sign(
    payload,
    process.env.JWT_SECRET,
    {
      expiresIn: '1h',
      issuer: 'aaranya-jharkhand',
      audience: 'password-reset'
    }
  );
};

/**
 * Verify email verification token
 * @param {string} token - Verification token
 * @returns {Object} Decoded token payload
 */
const verifyEmailVerificationToken = (token) => {
  try {
    return jwt.verify(token, process.env.JWT_SECRET, {
      issuer: 'aaranya-jharkhand',
      audience: 'email-verification'
    });
  } catch (error) {
    throw new Error(`Invalid verification token: ${error.message}`);
  }
};

/**
 * Verify password reset token
 * @param {string} token - Password reset token
 * @returns {Object} Decoded token payload
 */
const verifyPasswordResetToken = (token) => {
  try {
    return jwt.verify(token, process.env.JWT_SECRET, {
      issuer: 'aaranya-jharkhand',
      audience: 'password-reset'
    });
  } catch (error) {
    throw new Error(`Invalid password reset token: ${error.message}`);
  }
};

/**
 * Extract token from request headers or cookies
 * @param {Object} req - Express request object
 * @returns {string|null} Extracted token
 */
const extractTokenFromRequest = (req) => {
  let token = null;

  // Check Authorization header
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }
  // Check cookies
  else if (req.cookies && req.cookies.token) {
    token = req.cookies.token;
  }
  // Check custom header
  else if (req.headers['x-auth-token']) {
    token = req.headers['x-auth-token'];
  }

  return token;
};

/**
 * Set secure cookie options
 * @param {Object} options - Additional cookie options
 * @returns {Object} Cookie options
 */
const getSecureCookieOptions = (options = {}) => {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    path: '/',
    ...options
  };
};

/**
 * Decode JWT token without verification (for debugging)
 * @param {string} token - JWT token
 * @returns {Object} Decoded token
 */
const decodeToken = (token) => {
  try {
    return jwt.decode(token, { complete: true });
  } catch (error) {
    throw new Error(`Failed to decode token: ${error.message}`);
  }
};

/**
 * Check if token is expired
 * @param {string} token - JWT token
 * @returns {boolean} True if expired
 */
const isTokenExpired = (token) => {
  try {
    const decoded = jwt.decode(token);
    if (!decoded || !decoded.exp) {
      return true;
    }
    
    const currentTime = Math.floor(Date.now() / 1000);
    return decoded.exp < currentTime;
  } catch (error) {
    return true;
  }
};

/**
 * Get token expiration time
 * @param {string} token - JWT token
 * @returns {Date|null} Expiration date
 */
const getTokenExpiration = (token) => {
  try {
    const decoded = jwt.decode(token);
    if (!decoded || !decoded.exp) {
      return null;
    }
    
    return new Date(decoded.exp * 1000);
  } catch (error) {
    return null;
  }
};

/**
 * Generate API key for external integrations
 * @param {string} userId - User ID
 * @param {string} purpose - API key purpose
 * @returns {string} API key
 */
const generateApiKey = (userId, purpose = 'general') => {
  const payload = {
    id: userId,
    type: 'api_key',
    purpose: purpose,
    iat: Math.floor(Date.now() / 1000)
  };

  return jwt.sign(
    payload,
    process.env.JWT_SECRET,
    {
      issuer: 'aaranya-jharkhand',
      audience: 'api-access'
    }
  );
};

/**
 * Verify API key
 * @param {string} apiKey - API key to verify
 * @returns {Object} Decoded API key payload
 */
const verifyApiKey = (apiKey) => {
  try {
    return jwt.verify(apiKey, process.env.JWT_SECRET, {
      issuer: 'aaranya-jharkhand',
      audience: 'api-access'
    });
  } catch (error) {
    throw new Error(`Invalid API key: ${error.message}`);
  }
};

module.exports = {
  generateAccessToken,
  generateRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
  generateTokenPair,
  generateSecureToken,
  generateEmailVerificationToken,
  generatePasswordResetToken,
  verifyEmailVerificationToken,
  verifyPasswordResetToken,
  extractTokenFromRequest,
  getSecureCookieOptions,
  decodeToken,
  isTokenExpired,
  getTokenExpiration,
  generateApiKey,
  verifyApiKey
};