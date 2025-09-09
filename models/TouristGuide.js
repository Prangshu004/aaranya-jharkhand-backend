/**
 * Tourist Guide Model
 * Extended profile for users with touristGuide role
 */

const mongoose = require('mongoose');

const touristGuideSchema = new mongoose.Schema({
  // Link back to user login
  user: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: [true, 'User reference is required'],
    unique: true
  },

  // Professional information
  guideName: {
    type: String,
    required: [true, 'Guide name is required'],
    trim: true,
    maxlength: [100, 'Guide name cannot exceed 100 characters']
  },
  bio: {
    type: String,
    maxlength: [1000, 'Bio cannot exceed 1000 characters']
  },
  specialization: [{
    type: String,
    enum: [
      'historical-sites',
      'cultural-tours',
      'adventure-tours',
      'nature-wildlife',
      'religious-sites',
      'food-tours',
      'photography-tours',
      'trekking-hiking',
      'city-tours',
      'heritage-walks',
      'art-craft-tours',
      'festival-tours',
      'eco-tours',
      'beach-tours',
      'mountain-tours'
    ]
  }],

  // Languages spoken
  languagesSpoken: [{
    language: {
      type: String,
      required: true,
      enum: [
        'english', 'hindi', 'bengali', 'telugu', 'marathi', 'tamil',
        'gujarati', 'urdu', 'kannada', 'odia', 'punjabi', 'malayalam',
        'assamese', 'maithili', 'sanskrit', 'french', 'german', 'spanish',
        'italian', 'japanese', 'korean', 'chinese', 'russian', 'arabic'
      ]
    },
    proficiency: {
      type: String,
      enum: ['basic', 'intermediate', 'advanced', 'native'],
      default: 'intermediate'
    }
  }],

  // Experience and qualifications
  experienceYears: {
    type: Number,
    required: [true, 'Experience years is required'],
    min: [0, 'Experience cannot be negative'],
    max: [50, 'Experience cannot exceed 50 years']
  },
  qualifications: [{
    type: String,
    enum: [
      'tourism-diploma',
      'history-degree',
      'archaeology-degree',
      'hospitality-management',
      'language-certification',
      'first-aid-certified',
      'wilderness-first-aid',
      'tour-guide-license',
      'cultural-studies',
      'geography-degree',
      'other'
    ]
  }],
  certifications: [{
    name: {
      type: String,
      required: true,
      trim: true
    },
    issuingAuthority: {
      type: String,
      required: true,
      trim: true
    },
    issueDate: Date,
    expiryDate: Date,
    certificateUrl: {
      type: String,
      validate: {
        validator: function(v) {
          return !v || /^https?:\/\/.+\.(jpg|jpeg|png|pdf)$/i.test(v);
        },
        message: 'Please provide a valid certificate URL'
      }
    }
  }],

  // Service areas
  serviceArea: {
    type: String,
    required: [true, 'Service area is required'],
    trim: true
  },
  serviceRadius: {
    type: Number,
    default: 50, // kilometers
    min: [1, 'Service radius must be at least 1 km'],
    max: [500, 'Service radius cannot exceed 500 km']
  },
  preferredLocations: [{
    name: {
      type: String,
      required: true,
      trim: true
    },
    type: {
      type: String,
      enum: ['city', 'state', 'region', 'landmark', 'national-park', 'heritage-site'],
      default: 'city'
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      validate: {
        validator: function(v) {
          return !v || (v.length === 2 && 
                 v[0] >= -180 && v[0] <= 180 && // longitude
                 v[1] >= -90 && v[1] <= 90);     // latitude
        },
        message: 'Invalid coordinates'
      }
    }
  }],

  // Pricing
  pricing: {
    hourlyRate: {
      type: Number,
      min: [0, 'Hourly rate cannot be negative']
    },
    dailyRate: {
      type: Number,
      min: [0, 'Daily rate cannot be negative']
    },
    groupDiscountPercentage: {
      type: Number,
      default: 0,
      min: [0, 'Discount cannot be negative'],
      max: [50, 'Discount cannot exceed 50%']
    },
    minimumBookingHours: {
      type: Number,
      default: 4,
      min: [1, 'Minimum booking must be at least 1 hour']
    }
  },

  // Availability
  availability: {
    monday: { available: { type: Boolean, default: true }, startTime: String, endTime: String },
    tuesday: { available: { type: Boolean, default: true }, startTime: String, endTime: String },
    wednesday: { available: { type: Boolean, default: true }, startTime: String, endTime: String },
    thursday: { available: { type: Boolean, default: true }, startTime: String, endTime: String },
    friday: { available: { type: Boolean, default: true }, startTime: String, endTime: String },
    saturday: { available: { type: Boolean, default: true }, startTime: String, endTime: String },
    sunday: { available: { type: Boolean, default: true }, startTime: String, endTime: String }
  },
  blackoutDates: [{
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    reason: String
  }],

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

  // Profile images
  profileImages: [{
    type: String,
    validate: {
      validator: function(v) {
        return /^https?:\/\/.+\.(jpg|jpeg|png|gif|webp)$/i.test(v);
      },
      message: 'Please provide a valid image URL'
    }
  }],

  // Ratings and reviews
  ratings: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking'
    },
    rating: {
      type: Number,
      required: [true, 'Rating is required'],
      min: [1, 'Rating must be between 1 and 5'],
      max: [5, 'Rating must be between 1 and 5']
    },
    comment: {
      type: String,
      maxlength: [1000, 'Review comment cannot exceed 1000 characters']
    },
    createdAt: {
      type: Date,
      default: Date.now
    },
    isApproved: {
      type: Boolean,
      default: true
    }
  }],
  averageRating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  totalRatings: {
    type: Number,
    default: 0
  },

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
  totalBookings: {
    type: Number,
    default: 0
  },
  completedTours: {
    type: Number,
    default: 0
  },
  totalRevenue: {
    type: Number,
    default: 0
  },
  responseTime: {
    type: Number,
    default: 24 // hours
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
    }
  },

  // Profile completion
  profileCompletionPercentage: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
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
// touristGuideSchema.index({ user: 1 });
touristGuideSchema.index({ verificationStatus: 1 });
touristGuideSchema.index({ serviceArea: 1 });
touristGuideSchema.index({ specialization: 1 });
touristGuideSchema.index({ 'languagesSpoken.language': 1 });
touristGuideSchema.index({ averageRating: -1 });
touristGuideSchema.index({ 'pricing.hourlyRate': 1 });
touristGuideSchema.index({ 'pricing.dailyRate': 1 });
touristGuideSchema.index({ govIdNumber: 1 });
touristGuideSchema.index({ guideName: 'text', bio: 'text', serviceArea: 'text' });

// Pre-save middleware
touristGuideSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  
  // Calculate profile completion percentage
  this.calculateProfileCompletion();
  
  // Calculate average rating
  this.calculateAverageRating();
  
  next();
});

// Method to calculate profile completion percentage
touristGuideSchema.methods.calculateProfileCompletion = function() {
  let completedFields = 0;
  const totalFields = 20;

  if (this.guideName) completedFields++;
  if (this.bio) completedFields++;
  if (this.specialization.length > 0) completedFields++;
  if (this.languagesSpoken.length > 0) completedFields++;
  if (this.experienceYears >= 0) completedFields++;
  if (this.qualifications.length > 0) completedFields++;
  if (this.serviceArea) completedFields++;
  if (this.preferredLocations.length > 0) completedFields++;
  if (this.pricing.hourlyRate || this.pricing.dailyRate) completedFields++;
  if (this.govIdType) completedFields++;
  if (this.govIdNumber) completedFields++;
  if (this.govIdDocumentUrl) completedFields++;
  if (this.contactInfo.phone) completedFields++;
  if (this.contactInfo.email) completedFields++;
  if (this.profileImages.length > 0) completedFields++;
  if (this.bankDetails.accountNumber) completedFields++;
  if (this.bankDetails.ifscCode) completedFields++;
  if (this.bankDetails.accountHolderName) completedFields++;
  if (this.certifications.length > 0) completedFields++;
  if (Object.values(this.availability).some(day => day.available)) completedFields++;

  this.profileCompletionPercentage = Math.round((completedFields / totalFields) * 100);
};

// Method to calculate average rating
touristGuideSchema.methods.calculateAverageRating = function() {
  if (this.ratings.length === 0) {
    this.averageRating = 0;
    this.totalRatings = 0;
    return;
  }

  const approvedRatings = this.ratings.filter(rating => rating.isApproved);
  const sum = approvedRatings.reduce((acc, rating) => acc + rating.rating, 0);
  
  this.averageRating = Math.round((sum / approvedRatings.length) * 10) / 10;
  this.totalRatings = approvedRatings.length;
};

// Method to check availability for a date
touristGuideSchema.methods.isAvailableOnDate = function(date) {
  const dayName = date.toLocaleDateString('en-US', { weekday: 'lowercase' });
  
  // Check if day is available
  if (!this.availability[dayName] || !this.availability[dayName].available) {
    return false;
  }
  
  // Check blackout dates
  const isBlackedOut = this.blackoutDates.some(blackout => 
    date >= blackout.startDate && date <= blackout.endDate
  );
  
  return !isBlackedOut;
};

// Method to add rating
touristGuideSchema.methods.addRating = function(userId, rating, comment, bookingId = null) {
  // Check if user already rated this guide
  const existingRating = this.ratings.find(r => 
    r.user.toString() === userId.toString()
  );

  if (existingRating) {
    existingRating.rating = rating;
    existingRating.comment = comment;
    existingRating.createdAt = new Date();
  } else {
    this.ratings.push({
      user: userId,
      booking: bookingId,
      rating,
      comment,
      createdAt: new Date()
    });
  }

  this.calculateAverageRating();
  return this.save();
};

// Static method to find by specialization
touristGuideSchema.statics.findBySpecialization = function(specialization) {
  return this.find({ 
    specialization: specialization,
    isVerified: true,
    isActive: true
  });
};

// Static method to find by language
touristGuideSchema.statics.findByLanguage = function(language) {
  return this.find({ 
    'languagesSpoken.language': language,
    isVerified: true,
    isActive: true
  });
};

// Static method to find by location
touristGuideSchema.statics.findByLocation = function(location) {
  return this.find({
    $or: [
      { serviceArea: new RegExp(location, 'i') },
      { 'preferredLocations.name': new RegExp(location, 'i') }
    ],
    isVerified: true,
    isActive: true
  });
};

// Static method to search guides
touristGuideSchema.statics.searchGuides = function(query) {
  return this.find({
    $text: { $search: query },
    isVerified: true,
    isActive: true
  }).sort({ score: { $meta: 'textScore' } });
};

module.exports = mongoose.model('TouristGuide', touristGuideSchema);