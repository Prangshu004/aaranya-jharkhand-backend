/**
 * Authentication Controller
 * Handles user registration, login, logout, and OAuth operations
 */

const User = require('../models/User');
const HotelOwner = require('../models/HotelOwner');
const Seller = require('../models/Seller');
const TouristGuide = require('../models/TouristGuide');
const Admin = require('../models/Admin');
const { generateTokenPair, generateEmailVerificationToken, generatePasswordResetToken, verifyEmailVerificationToken, verifyPasswordResetToken, getSecureCookieOptions, verifyRefreshToken } = require('../utils/jwt');

/**
 * Register a new user
 */
const register = async (req, res) => {
  try {
    const { name, email, password, phone, role = 'user' } = req.body;

    // Check if user already exists
    const existingUser = await User.findByEmail(email);
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User already exists with this email address'
      });
    }

    // Create new user
    const user = new User({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      passwordHash: password, // Will be hashed by pre-save middleware
      phone: phone?.trim(),
      role,
      authProvider: 'local'
    });

    await user.save();

    // Create role-specific profile if needed
    await createRoleSpecificProfile(user);

    // Generate email verification token
    const verificationToken = generateEmailVerificationToken(user._id, user.email);
    user.verificationToken = verificationToken;
    await user.save();

    // Generate JWT tokens
    const tokens = generateTokenPair(user);

    // Set secure cookie
    res.cookie('token', tokens.accessToken, getSecureCookieOptions());

    // TODO: Send verification email
    // await sendVerificationEmail(user.email, verificationToken);

    res.status(201).json({
      success: true,
      message: 'User registered successfully. Please check your email for verification.',
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          isVerified: user.isVerified
        },
        tokens,
        verificationToken: user.verificationToken
      }
    });

  } catch (error) {
    console.error('Registration error:', error);
    
    // Handle duplicate key error
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'User already exists with this email address'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Registration failed. Please try again.',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Login user
 */
const login = async (req, res) => {
  try {
    // User is already authenticated by Passport local strategy
    const user = req.user;

    // Generate JWT tokens
    const tokens = generateTokenPair(user);

    // Set secure cookie
    res.cookie('token', tokens.accessToken, getSecureCookieOptions());

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          isVerified: user.isVerified
        },
        tokens
      }
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Login failed. Please try again.',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Logout user
 */
const logout = async (req, res) => {
  try {
    // Clear the token cookie
    res.clearCookie('token', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/'
    });

    res.json({
      success: true,
      message: 'Logout successful'
    });

  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({
      success: false,
      message: 'Logout failed. Please try again.'
    });
  }
};

/**
 * Get current user profile
 */
const getProfile = async (req, res) => {
  try {
    const user = req.user;

    // Get role-specific profile data
    let roleProfile = null;
    switch (user.role) {
      case 'hotelOwner':
        roleProfile = await HotelOwner.findOne({ user: user._id });
        break;
      case 'seller':
        roleProfile = await Seller.findOne({ user: user._id });
        break;
      case 'touristGuide':
        roleProfile = await TouristGuide.findOne({ user: user._id });
        break;
      case 'admin':
        roleProfile = await Admin.findOne({ user: user._id });
        break;
    }

    res.json({
      success: true,
      data: {
        user,
        roleProfile
      }
    });

  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch profile'
    });
  }
};

/**
 * Update user profile
 */
const updateProfile = async (req, res) => {
  try {
    const { name, phone, preferredLanguage } = req.body;
    const user = req.user;

    // Update allowed fields
    if (name) user.name = name.trim();
    if (phone) user.phone = phone.trim();
    if (preferredLanguage) user.preferredLanguage = preferredLanguage;

    await user.save();

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          role: user.role,
          preferredLanguage: user.preferredLanguage,
          isVerified: user.isVerified
        }
      }
    });

  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update profile'
    });
  }
};

/**
 * Change password
 */
const changePassword = async (req, res) => {
  try {
    const { currentPassword, password } = req.body;
    const user = req.user;

    // Check if user has a password (OAuth users might not)
    if (!user.passwordHash) {
      return res.status(400).json({
        success: false,
        message: 'Cannot change password for social login accounts'
      });
    }

    // Verify current password
    const isCurrentPasswordValid = await user.comparePassword(currentPassword);
    if (!isCurrentPasswordValid) {
      return res.status(400).json({
        success: false,
        message: 'Current password is incorrect'
      });
    }

    // Update password
    user.passwordHash = password; // Will be hashed by pre-save middleware
    await user.save();

    res.json({
      success: true,
      message: 'Password changed successfully'
    });

  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to change password'
    });
  }
};

/**
 * Request password reset
 */
const requestPasswordReset = async (req, res) => {
  try {
    const { email } = req.body;

    const user = await User.findByEmail(email);
    if (!user) {
      // Don't reveal if user exists or not
      return res.json({
        success: true,
        message: 'If an account with that email exists, a password reset link has been sent.'
      });
    }

    // Generate password reset token
    const resetToken = generatePasswordResetToken(user._id, user.email);
    user.passwordResetToken = resetToken;
    user.passwordResetExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
    await user.save();

    // TODO: Send password reset email
    // await sendPasswordResetEmail(user.email, resetToken);

    res.json({
      success: true,
      message: 'If an account with that email exists, a password reset link has been sent.'
    });

  } catch (error) {
    console.error('Password reset request error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to process password reset request'
    });
  }
};

/**
 * Reset password
 */
const resetPassword = async (req, res) => {
  try {
    const { token, password } = req.body;

    // Verify reset token
    const decoded = verifyPasswordResetToken(token);
    
    const user = await User.findById(decoded.id);
    if (!user || user.passwordResetToken !== token) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired password reset token'
      });
    }

    // Check if token has expired
    if (user.passwordResetExpires < new Date()) {
      return res.status(400).json({
        success: false,
        message: 'Password reset token has expired'
      });
    }

    // Update password
    user.passwordHash = password; // Will be hashed by pre-save middleware
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    
    // Reset login attempts if any
    await user.resetLoginAttempts();
    
    await user.save();

    res.json({
      success: true,
      message: 'Password reset successfully'
    });

  } catch (error) {
    console.error('Password reset error:', error);
    res.status(400).json({
      success: false,
      message: 'Invalid or expired password reset token'
    });
  }
};

/**
 * Verify email
 */
const verifyEmail = async (req, res) => {
  try {
    const { token } = req.params;

    // Verify email verification token
    const decoded = verifyEmailVerificationToken(token);
    
    const user = await User.findById(decoded.id);
    if (!user || user.verificationToken !== token) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired verification token'
      });
    }

    // Mark email as verified
    user.isVerified = true;
    user.verificationToken = undefined;
    await user.save();

    res.json({
      success: true,
      message: 'Email verified successfully'
    });

  } catch (error) {
    console.error('Email verification error:', error);
    res.status(400).json({
      success: false,
      message: 'Invalid or expired verification token'
    });
  }
};

/**
 * Google OAuth callback
 */
const googleCallback = async (req, res) => {
  try {
    const user = req.user;

    // Generate JWT tokens
    const tokens = generateTokenPair(user);

    // Set secure cookie
    res.cookie('token', tokens.accessToken, getSecureCookieOptions());

    // Redirect to frontend with success
    res.redirect(`${process.env.FRONTEND_URL}/auth/success?token=${tokens.accessToken}`);

  } catch (error) {
    console.error('Google OAuth callback error:', error);
    res.redirect(`${process.env.FRONTEND_URL}/login?error=oauth_failed`);
  }
};

/**
 * Facebook OAuth callback
 */
const facebookCallback = async (req, res) => {
  try {
    const user = req.user;

    // Generate JWT tokens
    const tokens = generateTokenPair(user);

    // Set secure cookie
    res.cookie('token', tokens.accessToken, getSecureCookieOptions());

    // Redirect to frontend with success
    res.redirect(`${process.env.FRONTEND_URL}/auth/success?token=${tokens.accessToken}`);

  } catch (error) {
    console.error('Facebook OAuth callback error:', error);
    res.redirect(`${process.env.FRONTEND_URL}/login?error=oauth_failed`);
  }
};

/**
 * Refresh access token
 */
const refreshToken = async (req, res) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(401).json({
        success: false,
        message: 'Refresh token is required'
      });
    }

    // Verify refresh token
    const decoded = verifyRefreshToken(refreshToken);
    
    const user = await User.findById(decoded.id).select('-passwordHash');
    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Invalid refresh token'
      });
    }

    // Generate new token pair
    const tokens = generateTokenPair(user);

    // Set secure cookie
    res.cookie('token', tokens.accessToken, getSecureCookieOptions());

    res.json({
      success: true,
      message: 'Token refreshed successfully',
      data: { tokens }
    });

  } catch (error) {
    console.error('Token refresh error:', error);
    res.status(401).json({
      success: false,
      message: 'Invalid refresh token'
    });
  }
};

/**
 * Create role-specific profile
 */
const createRoleSpecificProfile = async (user) => {
  try {
    switch (user.role) {
      case 'hotelOwner':
        const hotelOwner = new HotelOwner({
          user: user._id,
          contactInfo: {
            phone: user.phone || '',
            email: user.email
          }
        });
        await hotelOwner.save();
        break;

      case 'seller':
        const seller = new Seller({
          user: user._id,
          shopName: `${user.name}'s Shop`,
          contactInfo: {
            phone: user.phone || '',
            email: user.email
          }
        });
        await seller.save();
        break;

      case 'touristGuide':
        const guide = new TouristGuide({
          user: user._id,
          guideName: user.name,
          contactInfo: {
            phone: user.phone || '',
            email: user.email
          }
        });
        await guide.save();
        break;

      case 'admin':
        const admin = new Admin({
          user: user._id,
          contactInfo: {
            phone: user.phone || '',
            email: user.email
          }
        });
        await admin.save();
        break;
    }
  } catch (error) {
    console.error('Error creating role-specific profile:', error);
    // Don't throw error as user creation should still succeed
  }
};

module.exports = {
  register,
  login,
  logout,
  getProfile,
  updateProfile,
  changePassword,
  requestPasswordReset,
  resetPassword,
  verifyEmail,
  googleCallback,
  facebookCallback,
  refreshToken
};