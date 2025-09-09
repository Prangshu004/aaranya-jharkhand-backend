/**
 * Hotel Owner Controller
 * Business logic for hotel owner profile management
 */

const HotelOwner = require('../models/HotelOwner');
const User = require('../models/User');

// @desc    Create or update hotel owner profile
// @route   POST /api/hotel-owner/profile
// @access  Private (hotelOwner only)
const createOrUpdateProfile = async (req, res) => {
  try {
    const {
      governmentIdType,
      governmentIdNumber,
      governmentIdDocument,
      businessName,
      businessType,
      businessRegistrationNumber,
      businessAddress,
      gstNumber,
      panNumber,
      contactInfo,
      bankDetails
    } = req.body;

    // Check if hotel owner profile already exists
    let hotelOwnerProfile = await HotelOwner.findOne({ user: req.user.id });

    if (hotelOwnerProfile) {
      // Update existing profile
      hotelOwnerProfile.governmentIdType = governmentIdType || hotelOwnerProfile.governmentIdType;
      hotelOwnerProfile.governmentIdNumber = governmentIdNumber || hotelOwnerProfile.governmentIdNumber;
      hotelOwnerProfile.governmentIdDocument = governmentIdDocument || hotelOwnerProfile.governmentIdDocument;
      hotelOwnerProfile.businessName = businessName || hotelOwnerProfile.businessName;
      hotelOwnerProfile.businessType = businessType || hotelOwnerProfile.businessType;
      hotelOwnerProfile.businessRegistrationNumber = businessRegistrationNumber || hotelOwnerProfile.businessRegistrationNumber;
      
      if (businessAddress) {
        hotelOwnerProfile.businessAddress = {
          ...hotelOwnerProfile.businessAddress,
          ...businessAddress
        };
      }
      
      hotelOwnerProfile.gstNumber = gstNumber || hotelOwnerProfile.gstNumber;
      hotelOwnerProfile.panNumber = panNumber || hotelOwnerProfile.panNumber;
      
      if (contactInfo) {
        hotelOwnerProfile.contactInfo = {
          ...hotelOwnerProfile.contactInfo,
          ...contactInfo
        };
      }
      
      if (bankDetails) {
        hotelOwnerProfile.bankDetails = {
          ...hotelOwnerProfile.bankDetails,
          ...bankDetails
        };
      }

      await hotelOwnerProfile.save();

      return res.json({
        success: true,
        message: 'Hotel owner profile updated successfully',
        data: hotelOwnerProfile
      });
    } else {
      // Create new profile
      const hotelOwnerData = {
        user: req.user.id,
        governmentIdType,
        governmentIdNumber,
        governmentIdDocument,
        businessName,
        businessType,
        businessRegistrationNumber,
        businessAddress,
        gstNumber,
        panNumber,
        contactInfo,
        bankDetails
      };

      // Required fields for new profile
      if (!governmentIdType || !governmentIdNumber || !businessName || !contactInfo) {
        return res.status(400).json({
          success: false,
          message: 'Required fields missing: governmentIdType, governmentIdNumber, businessName, and contactInfo are required'
        });
      }

      // Validate contactInfo required fields
      if (!contactInfo.phone || !contactInfo.email) {
        return res.status(400).json({
          success: false,
          message: 'Contact info must include phone and email'
        });
      }

      const newHotelOwner = new HotelOwner(hotelOwnerData);
      await newHotelOwner.save();

      res.status(201).json({
        success: true,
        message: 'Hotel owner profile created successfully',
        data: newHotelOwner
      });
    }
  } catch (error) {
    console.error('Error creating/updating hotel owner profile:', error);
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Hotel owner profile already exists for this user'
      });
    }
    // Return more detailed error information
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(e => e.message);
      return res.status(400).json({
        success: false,
        message: 'Validation Error',
        errors: errors
      });
    }
    res.status(500).json({
      success: false,
      message: 'Server error while creating/updating hotel owner profile',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get hotel owner profile
// @route   GET /api/hotel-owner/profile
// @access  Private (hotelOwner only)
const getProfile = async (req, res) => {
  try {
    const hotelOwnerProfile = await HotelOwner.findOne({ user: req.user.id })
      .populate('user', 'name email phone')
      .populate('hotels');

    if (!hotelOwnerProfile) {
      return res.status(404).json({
        success: false,
        message: 'Hotel owner profile not found'
      });
    }

    res.json({
      success: true,
      data: hotelOwnerProfile
    });
  } catch (error) {
    console.error('Error fetching hotel owner profile:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching hotel owner profile'
    });
  }
};

// @desc    Update hotel owner profile
// @route   PUT /api/hotel-owner/profile
// @access  Private (hotelOwner only)
const updateProfile = async (req, res) => {
  try {
    const {
      governmentIdType,
      governmentIdNumber,
      governmentIdDocument,
      businessName,
      businessType,
      businessRegistrationNumber,
      businessAddress,
      gstNumber,
      panNumber,
      contactInfo,
      bankDetails
    } = req.body;

    const hotelOwnerProfile = await HotelOwner.findOne({ user: req.user.id });

    if (!hotelOwnerProfile) {
      return res.status(404).json({
        success: false,
        message: 'Hotel owner profile not found'
      });
    }

    // Update profile fields
    if (governmentIdType !== undefined) hotelOwnerProfile.governmentIdType = governmentIdType;
    if (governmentIdNumber !== undefined) hotelOwnerProfile.governmentIdNumber = governmentIdNumber;
    if (governmentIdDocument !== undefined) hotelOwnerProfile.governmentIdDocument = governmentIdDocument;
    if (businessName !== undefined) hotelOwnerProfile.businessName = businessName;
    if (businessType !== undefined) hotelOwnerProfile.businessType = businessType;
    if (businessRegistrationNumber !== undefined) hotelOwnerProfile.businessRegistrationNumber = businessRegistrationNumber;
    
    if (businessAddress) {
      hotelOwnerProfile.businessAddress = {
        ...hotelOwnerProfile.businessAddress,
        ...businessAddress
      };
    }
    
    if (gstNumber !== undefined) hotelOwnerProfile.gstNumber = gstNumber;
    if (panNumber !== undefined) hotelOwnerProfile.panNumber = panNumber;
    
    if (contactInfo) {
      hotelOwnerProfile.contactInfo = {
        ...hotelOwnerProfile.contactInfo,
        ...contactInfo
      };
    }
    
    if (bankDetails) {
      hotelOwnerProfile.bankDetails = {
        ...hotelOwnerProfile.bankDetails,
        ...bankDetails
      };
    }

    await hotelOwnerProfile.save();

    res.json({
      success: true,
      message: 'Hotel owner profile updated successfully',
      data: hotelOwnerProfile
    });
  } catch (error) {
    console.error('Error updating hotel owner profile:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating hotel owner profile'
    });
  }
};

module.exports = {
  createOrUpdateProfile,
  getProfile,
  updateProfile
};