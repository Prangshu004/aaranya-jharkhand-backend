/**
 * Seller Controller
 * Business logic for seller profile management
 */

const Seller = require('../models/Seller');
const User = require('../models/User');

// @desc    Create or update seller profile
// @route   POST /api/seller/profile
// @access  Private (seller only)
const createOrUpdateProfile = async (req, res) => {
  try {
    const {
      shopName,
      shopDescription,
      shopCategory,
      businessAddress,
      govIdType,
      govIdNumber,
      govIdDocumentUrl,
      businessRegistrationNumber,
      businessRegistrationDocument,
      gstNumber,
      panNumber,
      bankDetails,
      contactInfo,
      shopImages
    } = req.body;

    // Check if seller profile already exists
    let sellerProfile = await Seller.findOne({ user: req.user.id });

    if (sellerProfile) {
      // Update existing profile
      sellerProfile.shopName = shopName || sellerProfile.shopName;
      sellerProfile.shopDescription = shopDescription || sellerProfile.shopDescription;
      sellerProfile.shopCategory = shopCategory || sellerProfile.shopCategory;
      
      if (businessAddress) {
        sellerProfile.businessAddress = {
          ...sellerProfile.businessAddress,
          ...businessAddress
        };
      }
      
      sellerProfile.govIdType = govIdType || sellerProfile.govIdType;
      sellerProfile.govIdNumber = govIdNumber || sellerProfile.govIdNumber;
      sellerProfile.govIdDocumentUrl = govIdDocumentUrl || sellerProfile.govIdDocumentUrl;
      sellerProfile.businessRegistrationNumber = businessRegistrationNumber || sellerProfile.businessRegistrationNumber;
      sellerProfile.businessRegistrationDocument = businessRegistrationDocument || sellerProfile.businessRegistrationDocument;
      sellerProfile.gstNumber = gstNumber || sellerProfile.gstNumber;
      sellerProfile.panNumber = panNumber || sellerProfile.panNumber;
      
      if (bankDetails) {
        sellerProfile.bankDetails = {
          ...sellerProfile.bankDetails,
          ...bankDetails
        };
      }
      
      if (contactInfo) {
        sellerProfile.contactInfo = {
          ...sellerProfile.contactInfo,
          ...contactInfo
        };
      }
      
      if (shopImages) {
        sellerProfile.shopImages = shopImages;
      }

      await sellerProfile.save();

      return res.json({
        success: true,
        message: 'Seller profile updated successfully',
        data: sellerProfile
      });
    } else {
      // Create new profile
      const sellerData = {
        user: req.user.id,
        shopName,
        shopDescription,
        shopCategory,
        businessAddress,
        govIdType,
        govIdNumber,
        govIdDocumentUrl,
        businessRegistrationNumber,
        businessRegistrationDocument,
        gstNumber,
        panNumber,
        bankDetails,
        contactInfo,
        shopImages
      };

      // Required fields for new profile
      if (!shopName || !shopCategory || !govIdType || !govIdNumber || !contactInfo) {
        return res.status(400).json({
          success: false,
          message: 'Required fields missing: shopName, shopCategory, govIdType, govIdNumber, and contactInfo are required'
        });
      }

      // Validate contactInfo required fields
      if (!contactInfo.phone || !contactInfo.email) {
        return res.status(400).json({
          success: false,
          message: 'Contact info must include phone and email'
        });
      }

      const newSeller = new Seller(sellerData);
      await newSeller.save();

      res.status(201).json({
        success: true,
        message: 'Seller profile created successfully',
        data: newSeller
      });
    }
  } catch (error) {
    console.error('Error creating/updating seller profile:', error);
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Seller profile already exists for this user'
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
      message: 'Server error while creating/updating seller profile',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get seller profile
// @route   GET /api/seller/profile
// @access  Private (seller or admin)
const getProfile = async (req, res) => {
  try {
    // If admin and sellerId query parameter is provided, view that specific seller
    // Otherwise, view the authenticated user's own profile
    let userId = req.user.id;
    if (['admin', 'superadmin'].includes(req.user.role) && req.query.sellerId) {
      userId = req.query.sellerId;
    }
    
    const sellerProfile = await Seller.findOne({ user: userId })
      .populate('user', 'name email phone')
      .populate('products');

    if (!sellerProfile) {
      return res.status(404).json({
        success: false,
        message: 'Seller profile not found'
      });
    }

    res.json({
      success: true,
      data: sellerProfile
    });
  } catch (error) {
    console.error('Error fetching seller profile:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching seller profile'
    });
  }
};

// @desc    Update seller profile
// @route   PUT /api/seller/profile
// @access  Private (seller only)
const updateProfile = async (req, res) => {
  try {
    const {
      shopName,
      shopDescription,
      shopCategory,
      businessAddress,
      govIdType,
      govIdNumber,
      govIdDocumentUrl,
      businessRegistrationNumber,
      businessRegistrationDocument,
      gstNumber,
      panNumber,
      bankDetails,
      contactInfo,
      shopImages
    } = req.body;

    const sellerProfile = await Seller.findOne({ user: req.user.id });

    if (!sellerProfile) {
      return res.status(404).json({
        success: false,
        message: 'Seller profile not found'
      });
    }

    // Update profile fields
    if (shopName !== undefined) sellerProfile.shopName = shopName;
    if (shopDescription !== undefined) sellerProfile.shopDescription = shopDescription;
    if (shopCategory !== undefined) sellerProfile.shopCategory = shopCategory;
    
    if (businessAddress) {
      sellerProfile.businessAddress = {
        ...sellerProfile.businessAddress,
        ...businessAddress
      };
    }
    
    if (govIdType !== undefined) sellerProfile.govIdType = govIdType;
    if (govIdNumber !== undefined) sellerProfile.govIdNumber = govIdNumber;
    if (govIdDocumentUrl !== undefined) sellerProfile.govIdDocumentUrl = govIdDocumentUrl;
    if (businessRegistrationNumber !== undefined) sellerProfile.businessRegistrationNumber = businessRegistrationNumber;
    if (businessRegistrationDocument !== undefined) sellerProfile.businessRegistrationDocument = businessRegistrationDocument;
    if (gstNumber !== undefined) sellerProfile.gstNumber = gstNumber;
    if (panNumber !== undefined) sellerProfile.panNumber = panNumber;
    
    if (bankDetails) {
      sellerProfile.bankDetails = {
        ...sellerProfile.bankDetails,
        ...bankDetails
      };
    }
    
    if (contactInfo) {
      sellerProfile.contactInfo = {
        ...sellerProfile.contactInfo,
        ...contactInfo
      };
    }
    
    if (shopImages !== undefined) sellerProfile.shopImages = shopImages;

    await sellerProfile.save();

    res.json({
      success: true,
      message: 'Seller profile updated successfully',
      data: sellerProfile
    });
  } catch (error) {
    console.error('Error updating seller profile:', error);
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
      message: 'Server error while updating seller profile',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

module.exports = {
  createOrUpdateProfile,
  getProfile,
  updateProfile
};