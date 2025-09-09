/**
 * Passport Configuration
 * OAuth strategies for Google and Facebook authentication
 */

const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const FacebookStrategy = require('passport-facebook').Strategy;
const JwtStrategy = require('passport-jwt').Strategy;
const ExtractJwt = require('passport-jwt').ExtractJwt;
const LocalStrategy = require('passport-local').Strategy;

const User = require('../models/User');

/**
 * Local Strategy for email/password authentication
 */
passport.use(new LocalStrategy({
  usernameField: 'email',
  passwordField: 'password'
}, async (email, password, done) => {
  try {
    // Find user by email
    const user = await User.findByEmail(email);
    
    if (!user) {
      return done(null, false, { message: 'Invalid email or password' });
    }

    // Check if account is locked
    if (user.isLocked) {
      return done(null, false, { 
        message: 'Account is temporarily locked due to multiple failed login attempts' 
      });
    }

    // Check if account is active
    if (!user.isActive) {
      return done(null, false, { message: 'Account has been deactivated' });
    }

    // For OAuth users, password might not be set
    if (user.authProvider !== 'local' || !user.passwordHash) {
      return done(null, false, { 
        message: 'Please use social login or reset your password' 
      });
    }

    // Verify password
    const isMatch = await user.comparePassword(password);
    
    if (!isMatch) {
      // Increment login attempts
      await user.incLoginAttempts();
      return done(null, false, { message: 'Invalid email or password' });
    }

    // Reset login attempts on successful login
    if (user.loginAttempts > 0) {
      await user.resetLoginAttempts();
    }

    // Update last login
    user.lastLogin = new Date();
    await user.save();

    return done(null, user);
  } catch (error) {
    return done(error);
  }
}));

/**
 * JWT Strategy for token-based authentication
 */
passport.use(new JwtStrategy({
  jwtFromRequest: ExtractJwt.fromExtractors([
    ExtractJwt.fromAuthHeaderAsBearerToken(),
    ExtractJwt.fromHeader('x-auth-token'),
    (req) => {
      let token = null;
      if (req && req.cookies) {
        token = req.cookies.token;
      }
      return token;
    }
  ]),
  secretOrKey: process.env.JWT_SECRET,
  issuer: 'aaranya-jharkhand',
  audience: 'aaranya-users'
}, async (payload, done) => {
  try {
    const user = await User.findById(payload.id).select('-passwordHash');
    
    if (!user) {
      return done(null, false);
    }

    if (!user.isActive) {
      return done(null, false);
    }

    if (user.isLocked) {
      return done(null, false);
    }

    return done(null, user);
  } catch (error) {
    return done(error, false);
  }
}));

/**
 * Google OAuth Strategy
 */
if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: '/api/auth/google/callback'
  }, async (accessToken, refreshToken, profile, done) => {
    try {
      // Check if user already exists with this Google ID
      let user = await User.findByProvider('google', profile.id);
      
      if (user) {
        // Update tokens
        user.accessToken = accessToken;
        user.refreshToken = refreshToken;
        user.lastLogin = new Date();
        await user.save();
        return done(null, user);
      }

      // Check if user exists with same email
      const email = profile.emails && profile.emails[0] ? profile.emails[0].value : null;
      if (email) {
        user = await User.findByEmail(email);
        
        if (user) {
          // Link Google account to existing user
          user.authProvider = 'google';
          user.providerId = profile.id;
          user.accessToken = accessToken;
          user.refreshToken = refreshToken;
          user.lastLogin = new Date();
          await user.save();
          return done(null, user);
        }
      }

      // Create new user
      const newUser = new User({
        name: profile.displayName || `${profile.name.givenName} ${profile.name.familyName}`,
        email: email,
        authProvider: 'google',
        providerId: profile.id,
        accessToken: accessToken,
        refreshToken: refreshToken,
        isVerified: true, // Google accounts are pre-verified
        lastLogin: new Date()
      });

      await newUser.save();
      return done(null, newUser);

    } catch (error) {
      console.error('Google OAuth error:', error);
      return done(error, null);
    }
  }));
}

/**
 * Facebook OAuth Strategy
 */
if (process.env.FACEBOOK_APP_ID && process.env.FACEBOOK_APP_SECRET) {
  passport.use(new FacebookStrategy({
    clientID: process.env.FACEBOOK_APP_ID,
    clientSecret: process.env.FACEBOOK_APP_SECRET,
    callbackURL: '/api/auth/facebook/callback',
    profileFields: ['id', 'displayName', 'name', 'emails', 'picture.type(large)']
  }, async (accessToken, refreshToken, profile, done) => {
    try {
      // Check if user already exists with this Facebook ID
      let user = await User.findByProvider('facebook', profile.id);
      
      if (user) {
        // Update tokens
        user.accessToken = accessToken;
        user.refreshToken = refreshToken;
        user.lastLogin = new Date();
        await user.save();
        return done(null, user);
      }

      // Check if user exists with same email
      const email = profile.emails && profile.emails[0] ? profile.emails[0].value : null;
      if (email) {
        user = await User.findByEmail(email);
        
        if (user) {
          // Link Facebook account to existing user
          user.authProvider = 'facebook';
          user.providerId = profile.id;
          user.accessToken = accessToken;
          user.refreshToken = refreshToken;
          user.lastLogin = new Date();
          await user.save();
          return done(null, user);
        }
      }

      // Create new user
      const newUser = new User({
        name: profile.displayName || `${profile.name.givenName} ${profile.name.familyName}`,
        email: email,
        authProvider: 'facebook',
        providerId: profile.id,
        accessToken: accessToken,
        refreshToken: refreshToken,
        isVerified: true, // Facebook accounts are pre-verified
        lastLogin: new Date()
      });

      await newUser.save();
      return done(null, newUser);

    } catch (error) {
      console.error('Facebook OAuth error:', error);
      return done(error, null);
    }
  }));
}

/**
 * Serialize user for session
 */
passport.serializeUser((user, done) => {
  done(null, user._id);
});

/**
 * Deserialize user from session
 */
passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id).select('-passwordHash');
    done(null, user);
  } catch (error) {
    done(error, null);
  }
});

/**
 * Initialize Passport middleware
 */
const initializePassport = (app) => {
  app.use(passport.initialize());
  // Note: We're not using sessions for JWT-based auth
  // app.use(passport.session());
};

/**
 * Authenticate with local strategy
 */
const authenticateLocal = (req, res, next) => {
  passport.authenticate('local', { session: false }, (err, user, info) => {
    if (err) {
      return next(err);
    }
    
    if (!user) {
      return res.status(401).json({
        success: false,
        message: info.message || 'Authentication failed'
      });
    }
    
    req.user = user;
    next();
  })(req, res, next);
};

/**
 * Authenticate with JWT strategy
 */
const authenticateJWT = (req, res, next) => {
  passport.authenticate('jwt', { session: false }, (err, user, info) => {
    if (err) {
      return next(err);
    }
    
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired token'
      });
    }
    
    req.user = user;
    next();
  })(req, res, next);
};

/**
 * Optional JWT authentication (doesn't fail if no token)
 */
const optionalJWT = (req, res, next) => {
  passport.authenticate('jwt', { session: false }, (err, user, info) => {
    if (err) {
      // Log the error, but don't block the request
      console.error('Optional JWT auth error:', err);
      return next();
    }
    
    if (user) {
      req.user = user;
    }
    
    next();
  })(req, res, next);
};

/**
 * Google OAuth authentication
 */
const authenticateGoogle = passport.authenticate('google', {
  scope: ['profile', 'email']
});

/**
 * Google OAuth callback
 */
const googleCallback = passport.authenticate('google', { 
  session: false,
  failureRedirect: `${process.env.FRONTEND_URL}/login?error=oauth_failed`
});

/**
 * Facebook OAuth authentication
 */
const authenticateFacebook = passport.authenticate('facebook', {
  scope: ['email']
});

/**
 * Facebook OAuth callback
 */
const facebookCallback = passport.authenticate('facebook', { 
  session: false,
  failureRedirect: `${process.env.FRONTEND_URL}/login?error=oauth_failed`
});

module.exports = {
  initializePassport,
  authenticateLocal,
  authenticateJWT,
  optionalJWT,
  authenticateGoogle,
  googleCallback,
  authenticateFacebook,
  facebookCallback
};