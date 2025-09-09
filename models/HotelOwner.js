/**
 * Hotel Owner Model
 * Extended profile for users with hotelOwner role
 */

const mongoose = require('mongoose');

const hotelOwnerSchema = new mongoose.Schema({
  // Link back to user login
  user: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: [true, 'User reference is required'],
    unique: true
  },

  // Government ID verification
  governmentIdType: { 
    type: String, 
    // required: [true, 'Government ID type is required'],
    enum: ['aadhar', 'pan', 'passport', 'driving-license', 'voter-id']
  },
  governmentIdNumber: { 
    type: String, 
    // required: [true, 'Government ID number is required'],
    trim: true,
    validate: {
      validator: function(v) {
        // Basic validation - can be enhanced based on ID type
        return v && v.length >= 6;
      },
      message: 'Please provide a valid government ID number'
    }
  },
  governmentIdDocument: {
    type: String, // URL to uploaded document
    validate: {
      validator: function(v) {
        return !v || /^https?:\/\/.+\.(jpg|jpeg|png|pdf)$/i.test(v);
      },
      message: 'Please provide a valid document URL'
    }
  },

  // Verification status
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

  // Business information
  businessName: {
    type: String,
    trim: true,
    maxlength: [100, 'Business name cannot exceed 100 characters']
  },
  businessType: {
    type: String,
    enum: ['individual', 'partnership', 'private-limited', 'public-limited', 'llp'],
    default: 'individual'
  },
  businessRegistrationNumber: {
    type: String,
    trim: true
  },
  businessAddress: {
    street: String,
    city: String,
    state: String,
    country: { type: String, default: 'India' },
    pincode: {
      type: String,
      match: [/^\d{6}$/, 'Please provide a valid 6-digit pincode']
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

  // List of owned hotel IDs
  hotels: [{ 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Hotel' 
  }],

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
    alternatePhone: {
      type: String,
      match: [/^\+?[\d\s-()]{10,15}$/, 'Please provide a valid phone number']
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

  // Profile completion status
  profileCompletionPercentage: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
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
  totalBookings: {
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
// hotelOwnerSchema.index({ user: 1 });
hotelOwnerSchema.index({ verificationStatus: 1 });
hotelOwnerSchema.index({ governmentIdNumber: 1 });
hotelOwnerSchema.index({ gstNumber: 1 }, { sparse: true });
hotelOwnerSchema.index({ panNumber: 1 }, { sparse: true });

// Pre-save middleware
hotelOwnerSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  
  // Calculate profile completion percentage
  this.calculateProfileCompletion();
  
  next();
});

// Method to calculate profile completion percentage
hotelOwnerSchema.methods.calculateProfileCompletion = function() {
  let completedFields = 0;
  const totalFields = 15; // Adjust based on required fields

  // Check required fields
  if (this.governmentIdType) completedFields++;
  if (this.governmentIdNumber) completedFields++;
  if (this.governmentIdDocument) completedFields++;
  if (this.businessName) completedFields++;
  if (this.businessType) completedFields++;
  if (this.contactInfo.phone) completedFields++;
  if (this.contactInfo.email) completedFields++;
  if (this.businessAddress.street) completedFields++;
  if (this.businessAddress.city) completedFields++;
  if (this.businessAddress.state) completedFields++;
  if (this.businessAddress.pincode) completedFields++;
  if (this.bankDetails.accountNumber) completedFields++;
  if (this.bankDetails.ifscCode) completedFields++;
  if (this.bankDetails.accountHolderName) completedFields++;
  if (this.bankDetails.bankName) completedFields++;

  this.profileCompletionPercentage = Math.round((completedFields / totalFields) * 100);
};

// Method to add hotel
hotelOwnerSchema.methods.addHotel = function(hotelId) {
  if (!this.hotels.includes(hotelId)) {
    this.hotels.push(hotelId);
    return this.save();
  }
  return Promise.resolve(this);
};

// Method to remove hotel
hotelOwnerSchema.methods.removeHotel = function(hotelId) {
  this.hotels = this.hotels.filter(id => !id.equals(hotelId));
  return this.save();
};

// Static method to find by verification status
hotelOwnerSchema.statics.findByVerificationStatus = function(status) {
  return this.find({ verificationStatus: status });
};

// Static method to get analytics
hotelOwnerSchema.statics.getAnalytics = function() {
  return this.aggregate([
    {
      $group: {
        _id: '$verificationStatus',
        count: { $sum: 1 },
        averageProfileCompletion: { $avg: '$profileCompletionPercentage' }
      }
    }
  ]);
};

module.exports = mongoose.model('HotelOwner', hotelOwnerSchema);