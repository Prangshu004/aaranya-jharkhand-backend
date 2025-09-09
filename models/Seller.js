/**
 * Seller Model
 * Extended profile for users with seller role
 */

const mongoose = require('mongoose');

const sellerSchema = new mongoose.Schema({
  // Link back to user login
  user: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: [true, 'User reference is required'],
    unique: true
  },

  // Shop information
  shopName: { 
    type: String, 
    required: [true, 'Shop name is required'],
    trim: true,
    maxlength: [100, 'Shop name cannot exceed 100 characters']
  },
  shopDescription: {
    type: String,
    maxlength: [1000, 'Shop description cannot exceed 1000 characters']
  },
  shopCategory: {
    type: String,
    required: [true, 'Shop category is required'],
    enum: [
      'handicrafts',
      'textiles',
      'jewelry',
      'home-decor',
      'art-paintings',
      'pottery-ceramics',
      'woodwork',
      'metalwork',
      'leather-goods',
      'food-beverages',
      'spices-herbs',
      'books-stationery',
      'clothing-accessories',
      'toys-games',
      'electronics',
      'other'
    ]
  },

  // Business address
  businessAddress: {
    street: {
      type: String,
      required: [true, 'Street address is required'],
      trim: true
    },
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true
    },
    state: {
      type: String,
      required: [true, 'State is required'],
      trim: true
    },
    country: {
      type: String,
      default: 'India',
      trim: true
    },
    pincode: {
      type: String,
      required: [true, 'Pincode is required'],
      match: [/^\d{6}$/, 'Please provide a valid 6-digit pincode']
    }
  },

  // Government ID verification
  govIdType: { 
    type: String, 
    required: [true, 'Government ID type is required'],
    enum: ['aadhar', 'pan', 'passport', 'driving-license', 'voter-id']
  },
  govIdNumber: { 
    type: String, 
    required: [true, 'Government ID number is required'],
    trim: true,
    validate: {
      validator: function(v) {
        return v && v.length >= 6;
      },
      message: 'Please provide a valid government ID number'
    }
  },
  govIdDocumentUrl: {
    type: String,
    validate: {
      validator: function(v) {
        return !v || /^https?:\/\/.+\.(jpg|jpeg|png|pdf)$/i.test(v);
      },
      message: 'Please provide a valid document URL'
    }
  },

  // Business registration
  businessRegistrationNumber: {
    type: String,
    trim: true
  },
  businessRegistrationDocument: {
    type: String,
    validate: {
      validator: function(v) {
        return !v || /^https?:\/\/.+\.(jpg|jpeg|png|pdf)$/i.test(v);
      },
      message: 'Please provide a valid document URL'
    }
  },

  // Tax information
  gstNumber: {
    type: String,
    trim: true,
    validate: {
      validator: function(v) {
        return !v || /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(v);
      },
      message: 'Please provide a valid GST number'
    }
  },
  panNumber: {
    type: String,
    trim: true,
    validate: {
      validator: function(v) {
        return !v || /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(v);
      },
      message: 'Please provide a valid PAN number'
    }
  },

  // Banking details for payments
  bankDetails: {
    accountHolderName: {
      type: String,
      trim: true
    },
    accountNumber: {
      type: String,
      trim: true,
      validate: {
        validator: function(v) {
          return !v || /^\d{9,18}$/.test(v);
        },
        message: 'Please provide a valid account number'
      }
    },
    ifscCode: {
      type: String,
      trim: true,
      validate: {
        validator: function(v) {
          return !v || /^[A-Z]{4}0[A-Z0-9]{6}$/.test(v);
        },
        message: 'Please provide a valid IFSC code'
      }
    },
    bankName: {
      type: String,
      trim: true
    },
    branchName: {
      type: String,
      trim: true
    }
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
    whatsapp: {
      type: String,
      match: [/^\+?[\d\s-()]{10,15}$/, 'Please provide a valid WhatsApp number']
    }
  },

  // Shop images
  shopImages: [{
    type: String,
    validate: {
      validator: function(v) {
        return /^https?:\/\/.+\.(jpg|jpeg|png|gif|webp)$/i.test(v);
      },
      message: 'Please provide a valid image URL'
    }
  }],

  // Products reference (will be populated from Product model)
  products: [{ 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Product' 
  }],

  // Verification status
  isVerified: { 
    type: Boolean, 
    default: false 
  },
  verificationStatus: {
    type: String,
    enum: ['pending', 'verified', 'rejected'],
    default: 'pending'
  },
  verificationDate: Date,
  verificationNotes: {
    type: String,
    maxlength: [500, 'Verification notes cannot exceed 500 characters']
  },
  verifiedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User' // Admin who verified
  },

  // Account status
  isActive: {
    type: Boolean,
    default: true
  },
  isSuspended: {
    type: Boolean,
    default: false
  },
  suspensionReason: String,
  suspensionDate: Date,

  // Performance metrics
  totalProducts: {
    type: Number,
    default: 0
  },
  totalSales: {
    type: Number,
    default: 0
  },
  totalRevenue: {
    type: Number,
    default: 0
  },
  averageRating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  totalReviews: {
    type: Number,
    default: 0
  },

  // Profile completion
  profileCompletionPercentage: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },

  // Seller preferences
  preferences: {
    autoApproveOrders: {
      type: Boolean,
      default: false
    },
    allowCOD: {
      type: Boolean,
      default: true
    },
    processingTime: {
      type: Number,
      default: 2, // days
      min: 1,
      max: 30
    },
    returnPolicy: {
      type: String,
      enum: ['no-return', '7-days', '15-days', '30-days'],
      default: '7-days'
    }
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
// sellerSchema.index({ user: 1 });
sellerSchema.index({ verificationStatus: 1 });
sellerSchema.index({ shopCategory: 1 });
sellerSchema.index({ 'businessAddress.city': 1, 'businessAddress.state': 1 });
sellerSchema.index({ govIdNumber: 1 });
sellerSchema.index({ gstNumber: 1 }, { sparse: true });
sellerSchema.index({ panNumber: 1 }, { sparse: true });
sellerSchema.index({ shopName: 'text', shopDescription: 'text' });

// Pre-save middleware
sellerSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  
  // Calculate profile completion percentage
  this.calculateProfileCompletion();
  
  next();
});

// Method to calculate profile completion percentage
sellerSchema.methods.calculateProfileCompletion = function() {
  let completedFields = 0;
  const totalFields = 18; // Adjust based on required fields

  // Check required fields
  if (this.shopName) completedFields++;
  if (this.shopDescription) completedFields++;
  if (this.shopCategory) completedFields++;
  if (this.businessAddress.street) completedFields++;
  if (this.businessAddress.city) completedFields++;
  if (this.businessAddress.state) completedFields++;
  if (this.businessAddress.pincode) completedFields++;
  if (this.govIdType) completedFields++;
  if (this.govIdNumber) completedFields++;
  if (this.govIdDocumentUrl) completedFields++;
  if (this.contactInfo.phone) completedFields++;
  if (this.contactInfo.email) completedFields++;
  if (this.bankDetails.accountNumber) completedFields++;
  if (this.bankDetails.ifscCode) completedFields++;
  if (this.bankDetails.accountHolderName) completedFields++;
  if (this.bankDetails.bankName) completedFields++;
  if (this.shopImages.length > 0) completedFields++;
  if (this.gstNumber || this.panNumber) completedFields++; // At least one tax ID

  this.profileCompletionPercentage = Math.round((completedFields / totalFields) * 100);
};

// Method to add product
sellerSchema.methods.addProduct = function(productId) {
  if (!this.products.includes(productId)) {
    this.products.push(productId);
    this.totalProducts = this.products.length;
    return this.save();
  }
  return Promise.resolve(this);
};

// Method to remove product
sellerSchema.methods.removeProduct = function(productId) {
  this.products = this.products.filter(id => !id.equals(productId));
  this.totalProducts = this.products.length;
  return this.save();
};

// Method to update performance metrics
sellerSchema.methods.updateMetrics = function(saleAmount, rating = null) {
  this.totalSales += 1;
  this.totalRevenue += saleAmount;
  
  if (rating) {
    const totalRatingPoints = this.averageRating * this.totalReviews;
    this.totalReviews += 1;
    this.averageRating = (totalRatingPoints + rating) / this.totalReviews;
    this.averageRating = Math.round(this.averageRating * 10) / 10; // Round to 1 decimal
  }
  
  return this.save();
};

// Static method to find by verification status
sellerSchema.statics.findByVerificationStatus = function(status) {
  return this.find({ verificationStatus: status });
};

// Static method to find by category
sellerSchema.statics.findByCategory = function(category) {
  return this.find({ 
    shopCategory: category,
    isVerified: true,
    isActive: true
  });
};

// Static method to search sellers
sellerSchema.statics.searchSellers = function(query) {
  return this.find({
    $text: { $search: query },
    isVerified: true,
    isActive: true
  }).sort({ score: { $meta: 'textScore' } });
};

// Static method to get analytics
sellerSchema.statics.getAnalytics = function() {
  return this.aggregate([
    {
      $group: {
        _id: '$verificationStatus',
        count: { $sum: 1 },
        totalRevenue: { $sum: '$totalRevenue' },
        averageRating: { $avg: '$averageRating' }
      }
    }
  ]);
};

module.exports = mongoose.model('Seller', sellerSchema);