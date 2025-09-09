/**
 * Hotel Model
 * Schema for hotel listings and management
 */

const mongoose = require('mongoose');

const hotelSchema = new mongoose.Schema({
  // Hotel owner reference
  owner: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: [true, 'Hotel owner is required']
  },

  // Basic hotel information
  name: { 
    type: String, 
    required: [true, 'Hotel name is required'],
    trim: true,
    maxlength: [100, 'Hotel name cannot exceed 100 characters']
  },
  description: {
    type: String,
    maxlength: [2000, 'Description cannot exceed 2000 characters']
  },

  // Location details
  address: { 
    type: String, 
    required: [true, 'Address is required'],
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
    match: [/^\d{6}$/, 'Please provide a valid 6-digit pincode']
  },

  // Geospatial location
  location: {
    type: { 
      type: String, 
      enum: ['Point'], 
      default: 'Point' 
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      required: [true, 'Coordinates are required'],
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

  // Hotel amenities
  amenities: [{
    type: String,
    enum: [
      'wifi', 'parking', 'pool', 'gym', 'spa', 'restaurant', 
      'room-service', 'laundry', 'concierge', 'business-center',
      'pet-friendly', 'wheelchair-accessible', 'air-conditioning',
      'heating', 'elevator', 'balcony', 'garden', 'terrace',
      'kitchen', 'minibar', 'safe', 'tv', 'telephone'
    ]
  }],

  // Hotel images
  images: [{
    type: String,
    validate: {
      validator: function(v) {
        return /^https?:\/\/.+\.(jpg|jpeg|png|gif|webp)$/i.test(v);
      },
      message: 'Please provide a valid image URL'
    }
  }],

  // Room types and pricing
  rooms: [{
    roomType: {
      type: String,
      required: [true, 'Room type is required'],
      enum: ['single', 'double', 'twin', 'triple', 'quad', 'suite', 'deluxe', 'premium']
    },
    description: {
      type: String,
      maxlength: [500, 'Room description cannot exceed 500 characters']
    },
    pricePerNight: {
      type: Number,
      required: [true, 'Price per night is required'],
      min: [0, 'Price cannot be negative']
    },
    maxGuests: {
      type: Number,
      required: [true, 'Max guests is required'],
      min: [1, 'Max guests must be at least 1'],
      max: [10, 'Max guests cannot exceed 10']
    },
    totalRooms: {
      type: Number,
      required: [true, 'Total rooms is required'],
      min: [1, 'Total rooms must be at least 1']
    },
    available: { 
      type: Boolean, 
      default: true 
    },
    amenities: [{
      type: String,
      enum: [
        'wifi', 'tv', 'ac', 'heater', 'minibar', 'safe', 'balcony',
        'sea-view', 'mountain-view', 'garden-view', 'city-view',
        'bathtub', 'shower', 'hairdryer', 'toiletries', 'towels',
        'desk', 'chair', 'wardrobe', 'telephone', 'room-service'
      ]
    }],
    images: [{
      type: String,
      validate: {
        validator: function(v) {
          return /^https?:\/\/.+\.(jpg|jpeg|png|gif|webp)$/i.test(v);
        },
        message: 'Please provide a valid image URL'
      }
    }]
  }],

  // Hotel policies
  policies: {
    checkInTime: {
      type: String,
      default: '14:00',
      match: [/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Please provide valid time format (HH:MM)']
    },
    checkOutTime: {
      type: String,
      default: '11:00',
      match: [/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Please provide valid time format (HH:MM)']
    },
    cancellationPolicy: {
      type: String,
      enum: ['flexible', 'moderate', 'strict'],
      default: 'moderate'
    },
    petPolicy: {
      type: String,
      enum: ['allowed', 'not-allowed', 'on-request'],
      default: 'not-allowed'
    },
    smokingPolicy: {
      type: String,
      enum: ['allowed', 'not-allowed', 'designated-areas'],
      default: 'not-allowed'
    }
  },

  // Contact information
  contact: {
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      match: [/^\+?[\d\s-()]{10,15}$/, 'Please provide a valid phone number']
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please provide a valid email']
    },
    website: {
      type: String,
      validate: {
        validator: function(v) {
          return !v || /^https?:\/\/.+\..+/.test(v);
        },
        message: 'Please provide a valid website URL'
      }
    }
  },

  // Ratings and reviews
  rating: { 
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

  // Hotel status
  isActive: {
    type: Boolean,
    default: true
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  verificationStatus: {
    type: String,
    enum: ['pending', 'verified', 'rejected'],
    default: 'pending'
  },

  // Business details
  businessLicense: {
    licenseNumber: String,
    licenseType: String,
    expiryDate: Date
  },
  taxId: String,

  // SEO and metadata
  slug: {
    type: String,
    unique: true,
    sparse: true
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

// Indexes for performance
hotelSchema.index({ location: '2dsphere' }); // Geospatial index
hotelSchema.index({ owner: 1 });
hotelSchema.index({ city: 1, state: 1 });
hotelSchema.index({ isActive: 1, isVerified: 1 });
hotelSchema.index({ rating: -1 });
hotelSchema.index({ 'rooms.pricePerNight': 1 });
hotelSchema.index({ name: 'text', description: 'text', city: 'text' }); // Text search

// Pre-save middleware
hotelSchema.pre('save', function(next) {
  // Generate slug from hotel name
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
hotelSchema.methods.calculateAverageRating = function() {
  if (this.reviews.length === 0) {
    this.rating = 0;
    this.totalRatings = 0;
    return;
  }

  const approvedReviews = this.reviews.filter(review => review.isApproved);
  const sum = approvedReviews.reduce((acc, review) => acc + review.rating, 0);
  
  this.rating = Math.round((sum / approvedReviews.length) * 10) / 10; // Round to 1 decimal
  this.totalRatings = approvedReviews.length;
};

// Method to get available rooms for date range
hotelSchema.methods.getAvailableRooms = async function(checkIn, checkOut) {
  const Booking = mongoose.model('Booking');
  
  // Find overlapping bookings
  const overlappingBookings = await Booking.find({
    hotel: this._id,
    status: { $in: ['confirmed', 'pending'] },
    $or: [
      {
        checkInDate: { $lt: checkOut },
        checkOutDate: { $gt: checkIn }
      }
    ]
  });

  // Calculate booked rooms by type
  const bookedRooms = {};
  overlappingBookings.forEach(booking => {
    // This would need to be implemented based on how room types are stored in bookings
    // For now, we'll assume all rooms are available
  });

  return this.rooms.filter(room => room.available);
};

// Method to get minimum price
hotelSchema.methods.getMinPrice = function() {
  if (this.rooms.length === 0) return 0;
  return Math.min(...this.rooms.map(room => room.pricePerNight));
};

// Static method to find hotels near location
hotelSchema.statics.findNearLocation = function(longitude, latitude, maxDistance = 10000) {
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
    isVerified: true
  });
};

// Static method to search hotels
hotelSchema.statics.searchHotels = function(query) {
  return this.find({
    $text: { $search: query },
    isActive: true,
    isVerified: true
  }).sort({ score: { $meta: 'textScore' } });
};

module.exports = mongoose.model('Hotel', hotelSchema);