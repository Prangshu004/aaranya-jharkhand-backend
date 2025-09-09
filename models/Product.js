/**
 * Product Model
 * Schema for marketplace products (handicrafts, homestays, eco-tours, etc.)
 */

const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  // Seller reference
  seller: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User', // References User with role 'seller'
    required: [true, 'Seller is required']
  },

  // Basic product information
  name: { 
    type: String, 
    required: [true, 'Product name is required'],
    trim: true,
    maxlength: [100, 'Product name cannot exceed 100 characters']
  },
  description: { 
    type: String,
    maxlength: [2000, 'Description cannot exceed 2000 characters']
  },

  // Category for filtering/grouping
  category: { 
    type: String, 
    required: [true, 'Category is required'],
    enum: [
      'handicraft',
      'homestay', 
      'eco-tour',
      'local-food',
      'cultural-experience',
      'adventure-activity',
      'transportation',
      'equipment-rental',
      'other'
    ]
  },

  // Pricing and inventory
  price: { 
    type: Number, 
    required: [true, 'Price is required'],
    min: [0, 'Price cannot be negative']
  },
  stock: { 
    type: Number, 
    default: 0,
    min: [0, 'Stock cannot be negative']
  },
  
  // Media
  images: [{
    type: String,
    validate: {
      validator: function(v) {
        return /^https?:\/\/.+\.(jpg|jpeg|png|gif|webp)$/i.test(v);
      },
      message: 'Please provide a valid image URL'
    }
  }],

  // Search and filtering
  tags: [{
    type: String,
    trim: true,
    lowercase: true
  }],

  // Location (for location-based products)
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      validate: {
        validator: function(v) {
          return v.length === 2 && 
                 v[0] >= -180 && v[0] <= 180 && // longitude
                 v[1] >= -90 && v[1] <= 90;     // latitude
        },
        message: 'Invalid coordinates'
      }
    }
  },
  address: {
    type: String,
    trim: true
  },
  city: {
    type: String,
    trim: true
  },
  state: {
    type: String,
    trim: true
  },

  // Ratings and reviews
  averageRating: { 
    type: Number, 
    default: 0,
    min: [0, 'Rating cannot be negative'],
    max: [5, 'Rating cannot exceed 5']
  },
  totalRatings: { 
    type: Number, 
    default: 0,
    min: [0, 'Total ratings cannot be negative']
  },
  reviews: [{
    user: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: 'User',
      required: true
    },
    rating: { 
      type: Number, 
      min: [1, 'Rating must be between 1 and 5'],
      max: [5, 'Rating must be between 1 and 5'],
      required: true
    },
    comment: { 
      type: String,
      maxlength: [500, 'Review comment cannot exceed 500 characters']
    },
    createdAt: { 
      type: Date, 
      default: Date.now 
    },
    // Moderation
    isApproved: {
      type: Boolean,
      default: true
    }
  }],

  // Product status
  isActive: {
    type: Boolean,
    default: true
  },
  isApproved: {
    type: Boolean,
    default: false // Requires admin approval
  },
  
  // SEO and metadata
  slug: {
    type: String,
    unique: true,
    sparse: true
  },
  metaTitle: String,
  metaDescription: String,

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

// Indexes for performance
productSchema.index({ seller: 1 });
productSchema.index({ category: 1 });
productSchema.index({ isActive: 1, isApproved: 1 });
productSchema.index({ averageRating: -1 });
productSchema.index({ price: 1 });
productSchema.index({ createdAt: -1 });
productSchema.index({ location: '2dsphere' }); // For geospatial queries
productSchema.index({ tags: 1 });
productSchema.index({ name: 'text', description: 'text', tags: 'text' }); // Text search

// Pre-save middleware to generate slug
productSchema.pre('save', function(next) {
  if (this.isModified('name') && !this.slug) {
    this.slug = this.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }
  this.updatedAt = Date.now();
  next();
});

// Method to calculate average rating
productSchema.methods.calculateAverageRating = function() {
  if (this.reviews.length === 0) {
    this.averageRating = 0;
    this.totalRatings = 0;
    return;
  }

  const approvedReviews = this.reviews.filter(review => review.isApproved);
  const sum = approvedReviews.reduce((acc, review) => acc + review.rating, 0);
  
  this.averageRating = Math.round((sum / approvedReviews.length) * 10) / 10; // Round to 1 decimal
  this.totalRatings = approvedReviews.length;
};

// Method to add review
productSchema.methods.addReview = function(userId, rating, comment) {
  // Check if user already reviewed this product
  const existingReview = this.reviews.find(review => 
    review.user.toString() === userId.toString()
  );

  if (existingReview) {
    // Update existing review
    existingReview.rating = rating;
    existingReview.comment = comment;
    existingReview.createdAt = new Date();
  } else {
    // Add new review
    this.reviews.push({
      user: userId,
      rating,
      comment,
      createdAt: new Date()
    });
  }

  this.calculateAverageRating();
  return this.save();
};

// Static method to find products by category
productSchema.statics.findByCategory = function(category) {
  return this.find({ 
    category, 
    isActive: true, 
    isApproved: true 
  });
};

// Static method to find products near location
productSchema.statics.findNearLocation = function(longitude, latitude, maxDistance = 10000) {
  return this.find({
    location: {
      $near: {
        $geometry: {
          type: 'Point',
          coordinates: [longitude, latitude]
        },
        $maxDistance: maxDistance // in meters
      }
    },
    isActive: true,
    isApproved: true
  });
};

// Static method for text search
productSchema.statics.searchProducts = function(query) {
  return this.find({
    $text: { $search: query },
    isActive: true,
    isApproved: true
  }).sort({ score: { $meta: 'textScore' } });
};

module.exports = mongoose.model('Product', productSchema);