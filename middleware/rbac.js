/**
 * RBAC Middleware
 * Role-based access control utilities
 */

const { authenticate, authorize } = require('./auth');

// Authentication middleware
const authenticateToken = authenticate;

// Authorization middleware for specific roles
const authorizeRole = (roles) => {
  return authorize(...roles);
};

module.exports = {
  authenticateToken,
  authorizeRole
};