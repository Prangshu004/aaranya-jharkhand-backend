/**
 * Booking Model
 * Universal booking schema for hotels, guides, events, homestays, etc.
 */

const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  // Who booked
  user: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: [true, 'User is required']
  },

  // What they booked (can be hotel, guide, event, homestay, etc.)
  serviceType: {
    type: String,
    enum: ['hotel', 'guide', 'event', 'homestay', 'product'],
    required: [true, 'Service type is required']
  },
  
  serviceId: { 
    type: mongoose.Schema.Types.ObjectId,
    required: [true, 'Service ID is required'],
    refPath: 'serviceTypeModel' // Dynamic reference
  },

  // This field holds the actual model name for refPath
  serviceTypeModel: { 
    type: String, 
    required: [true, 'Service type model is required'],
    enum: ['Hotel', 'TouristGuide', 'Event', 'Homestay', 'Product']
  },

  // Explicit hotel field for direct populate/filtering
  hotel: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Hotel' 
  },

  // Booking details
  checkInDate: { 
    type: Date,
    validate: {
      validator: function(v) {
        // Check-in date should be in the future (for new bookings)
        return !v || v >= new Date().setHours(0, 0, 0, 0);
      },
      message: 'Check-in date cannot be in the past'
    }
  },
  checkOutDate: { 
    type: Date,
    validate: {
      validator: function(v) {
        // Check-out date should be after check-in date
        return !v || !this.checkInDate || v > this.checkInDate;
      },
      message: 'Check-out date must be after check-in date'
    }
  },
  
  bookingDate: { 
    type: Date, 
    default: Date.now 
  },
  
  totalPrice: { 
    type: Number,
    required: [true, 'Total price is required'],
    min: [0, 'Total price cannot be negative']
  },
  
  numberOfGuests: { 
    type: Number,
    default: 1,
    min: [1, 'Number of guests must be at least 1'],
    max: [20, 'Number of guests cannot exceed 20']
  },

  // Guest details
  guestDetails: {
    primaryGuest: {
      name: {
        type: String,
        required: [true, 'Primary guest name is required']
      },
      email: {
        type: String,
        required: [true, 'Primary guest email is required'],
        match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please provide a valid email']
      },
      phone: {
        type: String,
        required: [true, 'Primary guest phone is required']
      }
    },
    additionalGuests: [{
      name: String,
      age: {
        type: Number,
        min: [0, 'Age cannot be negative'],
        max: [120, 'Age cannot exceed 120']
      }
    }]
  },

  // Special requests
  specialRequests: {
    type: String,
    maxlength: [500, 'Special requests cannot exceed 500 characters']
  },

  // Status tracking
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'cancelled', 'completed', 'no-show'],
    default: 'pending'
  },

  // Payment information
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'partially-paid', 'refunded', 'failed'],
    default: 'pending'
  },
  
  paymentMethod: {
    type: String,
    enum: ['credit-card', 'debit-card', 'upi', 'net-banking', 'wallet', 'cash'],
    default: 'credit-card'
  },
  
  transactionId: { 
    type: String,
    sparse: true // Allows multiple null values
  },
  
  paymentDetails: {
    amountPaid: {
      type: Number,
      default: 0,
      min: [0, 'Amount paid cannot be negative']
    },
    paymentDate: Date,
    refundAmount: {
      type: Number,
      default: 0,
      min: [0, 'Refund amount cannot be negative']
    },
    refundDate: Date,
    refundReason: String
  },

  // Cancellation details
  cancellation: {
    cancelledBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    cancellationDate: Date,
    cancellationReason: {
      type: String,
      maxlength: [500, 'Cancellation reason cannot exceed 500 characters']
    },
    refundEligible: {
      type: Boolean,
      default: false
    }
  },

  // Review and rating (after completion)
  review: {
    rating: {
      type: Number,
      min: [1, 'Rating must be between 1 and 5'],
      max: [5, 'Rating must be between 1 and 5']
    },
    comment: {
      type: String,
      maxlength: [1000, 'Review comment cannot exceed 1000 characters']
    },
    reviewDate: Date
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
bookingSchema.index({ user: 1 });
bookingSchema.index({ serviceType: 1, serviceId: 1 });
bookingSchema.index({ hotel: 1 });
bookingSchema.index({ status: 1 });
bookingSchema.index({ paymentStatus: 1 });
bookingSchema.index({ bookingDate: -1 });
bookingSchema.index({ checkInDate: 1, checkOutDate: 1 });

// Pre-save middleware to update timestamps
bookingSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  
  // Set serviceTypeModel based on serviceType
  if (this.isModified('serviceType')) {
    const modelMap = {
      'hotel': 'Hotel',
      'guide': 'TouristGuide',
      'event': 'Event',
      'homestay': 'Homestay',
      'product': 'Product'
    };
    this.serviceTypeModel = modelMap[this.serviceType];
  }
  
  next();
});

// Method to calculate booking duration in days
bookingSchema.methods.getDuration = function() {
  if (!this.checkInDate || !this.checkOutDate) return 0;
  
  const diffTime = Math.abs(this.checkOutDate - this.checkInDate);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
};

// Method to check if booking can be cancelled
bookingSchema.methods.canBeCancelled = function() {
  if (this.status === 'cancelled' || this.status === 'completed') {
    return false;
  }
  
  // Allow cancellation up to 24 hours before check-in
  if (this.checkInDate) {
    const now = new Date();
    const timeDiff = this.checkInDate.getTime() - now.getTime();
    const hoursDiff = timeDiff / (1000 * 3600);
    return hoursDiff > 24;
  }
  
  return true;
};

// Method to calculate refund amount based on cancellation policy
bookingSchema.methods.calculateRefund = function() {
  if (!this.canBeCancelled()) return 0;
  
  const now = new Date();
  const timeDiff = this.checkInDate.getTime() - now.getTime();
  const daysDiff = timeDiff / (1000 * 3600 * 24);
  
  // Refund policy: 
  // - More than 7 days: 90% refund
  // - 3-7 days: 50% refund
  // - 1-3 days: 25% refund
  // - Less than 1 day: No refund
  
  if (daysDiff > 7) return this.totalPrice * 0.9;
  if (daysDiff > 3) return this.totalPrice * 0.5;
  if (daysDiff > 1) return this.totalPrice * 0.25;
  return 0;
};

// Static method to find bookings by date range
bookingSchema.statics.findByDateRange = function(startDate, endDate) {
  return this.find({
    $or: [
      {
        checkInDate: {
          $gte: startDate,
          $lte: endDate
        }
      },
      {
        checkOutDate: {
          $gte: startDate,
          $lte: endDate
        }
      },
      {
        checkInDate: { $lte: startDate },
        checkOutDate: { $gte: endDate }
      }
    ]
  });
};

// Static method to get booking analytics
bookingSchema.statics.getAnalytics = function(startDate, endDate) {
  return this.aggregate([
    {
      $match: {
        bookingDate: {
          $gte: startDate,
          $lte: endDate
        }
      }
    },
    {
      $group: {
        _id: '$serviceType',
        totalBookings: { $sum: 1 },
        totalRevenue: { $sum: '$totalPrice' },
        averageBookingValue: { $avg: '$totalPrice' },
        confirmedBookings: {
          $sum: { $cond: [{ $eq: ['$status', 'confirmed'] }, 1, 0] }
        },
        cancelledBookings: {
          $sum: { $cond: [{ $eq: ['$status', 'cancelled'] }, 1, 0] }
        }
      }
    }
  ]);
};

module.exports = mongoose.model('Booking', bookingSchema);