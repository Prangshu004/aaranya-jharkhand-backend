/**
 * Admin Model
 * Extended profile for users with admin role
 */

const mongoose = require('mongoose');

const adminSchema = new mongoose.Schema({
  // Link back to user login
  user: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: [true, 'User reference is required'],
    unique: true
  },

  // Admin permissions
  permissions: {
    // Analytics permissions
    viewBookingAnalytics: { 
      type: Boolean, 
      default: true 
    },
    viewProductAnalytics: { 
      type: Boolean, 
      default: true 
    },
    viewUserAnalytics: { 
      type: Boolean, 
      default: true 
    },
    viewFinancialAnalytics: { 
      type: Boolean, 
      default: true 
    },

    // User management permissions
    manageUsers: { 
      type: Boolean, 
      default: true 
    },
    banUsers: { 
      type: Boolean, 
      default: true 
    },
    deleteUsers: { 
      type: Boolean, 
      default: false 
    },
    editUserProfiles: { 
      type: Boolean, 
      default: true 
    },

    // Role management permissions
    grantRoles: { 
      type: Boolean, 
      default: true 
    },
    revokeRoles: { 
      type: Boolean, 
      default: true 
    },

    // Validation and verification permissions
    validateProfiles: { 
      type: Boolean, 
      default: true 
    },
    verifyHotelOwners: { 
      type: Boolean, 
      default: true 
    },
    verifySellers: { 
      type: Boolean, 
      default: true 
    },
    verifyTouristGuides: { 
      type: Boolean, 
      default: true 
    },

    // Content management permissions
    manageProducts: { 
      type: Boolean, 
      default: true 
    },
    approveProducts: { 
      type: Boolean, 
      default: true 
    },
    manageHotels: { 
      type: Boolean, 
      default: true 
    },
    approveHotels: { 
      type: Boolean, 
      default: true 
    },

    // Booking management permissions
    manageBookings: { 
      type: Boolean, 
      default: true 
    },
    refundBookings: { 
      type: Boolean, 
      default: true 
    },

    // Review and rating management
    moderateReviews: { 
      type: Boolean, 
      default: true 
    },
    deleteReviews: { 
      type: Boolean, 
      default: true 
    },

    // System settings
    manageSystemSettings: { 
      type: Boolean, 
      default: false 
    },
    accessLogs: { 
      type: Boolean, 
      default: true 
    }
  },

  // Admin department/specialization
  department: {
    type: String,
    enum: [
      'user-management',
      'content-moderation',
      'financial-operations',
      'technical-support',
      'customer-service',
      'marketing',
      'analytics',
      'general'
    ],
    default: 'general'
  },

  // Admin level (for hierarchical permissions)
  adminLevel: {
    type: String,
    enum: ['junior', 'senior', 'lead', 'manager'],
    default: 'junior'
  },

  // Contact information
  contactInfo: {
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      match: [/^\+?[\d\s-()]{10,15}$/, 'Please provide a valid phone number']
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      lowercase: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please provide a valid email']
    },
    emergencyContact: {
      type: String,
      match: [/^\+?[\d\s-()]{10,15}$/, 'Please provide a valid emergency contact number']
    }
  },

  // Work schedule
  workSchedule: {
    monday: { working: { type: Boolean, default: true }, startTime: String, endTime: String },
    tuesday: { working: { type: Boolean, default: true }, startTime: String, endTime: String },
    wednesday: { working: { type: Boolean, default: true }, startTime: String, endTime: String },
    thursday: { working: { type: Boolean, default: true }, startTime: String, endTime: String },
    friday: { working: { type: Boolean, default: true }, startTime: String, endTime: String },
    saturday: { working: { type: Boolean, default: false }, startTime: String, endTime: String },
    sunday: { working: { type: Boolean, default: false }, startTime: String, endTime: String }
  },

  // Admin activity tracking
  activityLog: [{
    action: {
      type: String,
      required: true,
      enum: [
        'user-banned', 'user-unbanned', 'user-deleted', 'user-verified',
        'product-approved', 'product-rejected', 'product-deleted',
        'hotel-approved', 'hotel-rejected', 'hotel-deleted',
        'seller-verified', 'seller-rejected',
        'guide-verified', 'guide-rejected',
        'booking-refunded', 'booking-cancelled',
        'review-approved', 'review-deleted',
        'role-granted', 'role-revoked',
        'settings-updated', 'other'
      ]
    },
    targetType: {
      type: String,
      enum: ['User', 'Product', 'Hotel', 'Booking', 'Review', 'Seller', 'TouristGuide', 'HotelOwner', 'System']
    },
    targetId: {
      type: mongoose.Schema.Types.ObjectId,
      refPath: 'activityLog.targetType'
    },
    description: {
      type: String,
      required: true,
      maxlength: [500, 'Description cannot exceed 500 characters']
    },
    ipAddress: String,
    userAgent: String,
    timestamp: {
      type: Date,
      default: Date.now
    }
  }],

  // Performance metrics
  metrics: {
    totalActionsPerformed: {
      type: Number,
      default: 0
    },
    usersManaged: {
      type: Number,
      default: 0
    },
    verificationsCompleted: {
      type: Number,
      default: 0
    },
    issuesResolved: {
      type: Number,
      default: 0
    },
    averageResponseTime: {
      type: Number,
      default: 0 // in hours
    }
  },

  // Admin status
  isActive: {
    type: Boolean,
    default: true
  },
  lastActiveAt: {
    type: Date,
    default: Date.now
  },

  // Admin notes (for internal use)
  notes: {
    type: String,
    maxlength: [1000, 'Notes cannot exceed 1000 characters']
  },

  // Created by (which superadmin created this admin)
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User' // Should be a superadmin
  },

  // Timestamps
  createdAt: { 
    type: Date, 
    default: Date.now 
  },
  updatedAt: { 
    type: Date, 
    default: Date.now 
  }
});

// Indexes
// adminSchema.index({ user: 1 });
adminSchema.index({ department: 1 });
adminSchema.index({ adminLevel: 1 });
adminSchema.index({ isActive: 1 });
adminSchema.index({ 'activityLog.timestamp': -1 });
adminSchema.index({ 'activityLog.action': 1 });

// Pre-save middleware
adminSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Method to log activity
adminSchema.methods.logActivity = function(action, targetType, targetId, description, ipAddress = null, userAgent = null) {
  this.activityLog.push({
    action,
    targetType,
    targetId,
    description,
    ipAddress,
    userAgent,
    timestamp: new Date()
  });

  // Keep only last 1000 activities to prevent document from growing too large
  if (this.activityLog.length > 1000) {
    this.activityLog = this.activityLog.slice(-1000);
  }

  this.metrics.totalActionsPerformed += 1;
  this.lastActiveAt = new Date();
  
  return this.save();
};

// Method to check if admin has specific permission
adminSchema.methods.hasPermission = function(permission) {
  return this.permissions[permission] === true;
};

// Method to grant permission
adminSchema.methods.grantPermission = function(permission) {
  if (this.permissions.hasOwnProperty(permission)) {
    this.permissions[permission] = true;
    return this.save();
  }
  throw new Error(`Invalid permission: ${permission}`);
};

// Method to revoke permission
adminSchema.methods.revokePermission = function(permission) {
  if (this.permissions.hasOwnProperty(permission)) {
    this.permissions[permission] = false;
    return this.save();
  }
  throw new Error(`Invalid permission: ${permission}`);
};

// Method to get recent activities
adminSchema.methods.getRecentActivities = function(limit = 50) {
  return this.activityLog
    .sort((a, b) => b.timestamp - a.timestamp)
    .slice(0, limit);
};

// Method to update metrics
adminSchema.methods.updateMetrics = function(metricType, value = 1) {
  if (this.metrics.hasOwnProperty(metricType)) {
    this.metrics[metricType] += value;
    return this.save();
  }
  throw new Error(`Invalid metric type: ${metricType}`);
};

// Static method to find by department
adminSchema.statics.findByDepartment = function(department) {
  return this.find({ 
    department,
    isActive: true
  });
};

// Static method to find by permission
adminSchema.statics.findByPermission = function(permission) {
  const query = {};
  query[`permissions.${permission}`] = true;
  
  return this.find({
    ...query,
    isActive: true
  });
};

// Static method to get admin analytics
adminSchema.statics.getAnalytics = function(startDate, endDate) {
  return this.aggregate([
    {
      $match: {
        createdAt: {
          $gte: startDate,
          $lte: endDate
        }
      }
    },
    {
      $group: {
        _id: '$department',
        totalAdmins: { $sum: 1 },
        activeAdmins: {
          $sum: { $cond: [{ $eq: ['$isActive', true] }, 1, 0] }
        },
        totalActions: { $sum: '$metrics.totalActionsPerformed' },
        averageResponseTime: { $avg: '$metrics.averageResponseTime' }
      }
    }
  ]);
};

// Static method to get activity summary
adminSchema.statics.getActivitySummary = function(startDate, endDate) {
  return this.aggregate([
    { $unwind: '$activityLog' },
    {
      $match: {
        'activityLog.timestamp': {
          $gte: startDate,
          $lte: endDate
        }
      }
    },
    {
      $group: {
        _id: '$activityLog.action',
        count: { $sum: 1 },
        admins: { $addToSet: '$user' }
      }
    },
    {
      $sort: { count: -1 }
    }
  ]);
};

module.exports = mongoose.model('Admin', adminSchema);