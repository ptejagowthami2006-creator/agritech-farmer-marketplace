const crypto = require('crypto');
const User = require('../models/User');
const { generateToken } = require('../utils/token');
const { asyncHandler } = require('../utils/helpers');
const { createNotification, notifyAdmins } = require('../utils/notify');

const PUBLIC_ROLES = ['farmer', 'customer', 'business', 'goshala', 'landowner'];

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const register = asyncHandler(async (req, res) => {
  const { name, email, password, role, phone, organizationName, farmSize, location } = req.body;

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    return res.status(409).json({
      success: false,
      message: 'An account with this email address already exists.',
    });
  }

  // Prevent self-registration as administrator
  const safeRole = PUBLIC_ROLES.includes(role) ? role : 'customer';

  const user = await User.create({
    name,
    email,
    password,
    role: safeRole,
    phone: phone || '',
    organizationName: organizationName || '',
    farmSize: farmSize || '',
    location: {
      address: location?.address || '',
      village: location?.village || '',
      district: location?.district || '',
      state: location?.state || '',
      pincode: location?.pincode || '',
    },
  });

  const token = generateToken(user._id, user.role);

  await createNotification({
    recipient: user._id,
    title: 'Welcome to AgriTech!',
    message: `Your ${safeRole} account is ready. Start exploring markets, listings, and tools tailored to your role.`,
    type: 'system',
    link: `/dashboard/${safeRole}`,
  });

  await notifyAdmins({
    title: 'New User Registered',
    message: `${user.name} joined AgriTech as a ${safeRole}.`,
    type: 'system',
    link: '/dashboard/admin?tab=users',
  });

  res.status(201).json({
    success: true,
    message: 'Account registered successfully.',
    token,
    user: user.toJSON(),
  });
});

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user) {
    return res.status(401).json({
      success: false,
      message: 'Invalid email address or password.',
    });
  }

  if (!user.isActive) {
    return res.status(403).json({
      success: false,
      message: 'Your account has been deactivated by an administrator.',
    });
  }

  const isMatch = await user.matchPassword(password);
  if (!isMatch) {
    return res.status(401).json({
      success: false,
      message: 'Invalid email address or password.',
    });
  }

  const token = generateToken(user._id, user.role);

  res.json({
    success: true,
    message: 'Logged in successfully.',
    token,
    user: user.toJSON(),
  });
});

// @desc    Get current authenticated user
// @route   GET /api/auth/me
// @access  Private
const getMe = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    user: req.user,
  });
});

// @desc    Request password reset token
// @route   POST /api/auth/forgot-password
// @access  Public
const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email: email.toLowerCase() });

  if (!user) {
    // Generic message avoids user enumeration
    return res.json({
      success: true,
      message: 'If an account matches that email, a password reset link has been generated.',
    });
  }

  const resetToken = user.generateResetPasswordToken();
  await user.save({ validateBeforeSave: false });

  // For local/college demo environments without SMTP, return the reset token in response
  // when NODE_ENV !== 'production'
  const resetUrl = `${process.env.CLIENT_URL || 'http://localhost:5173'}/reset-password/${resetToken}`;

  res.json({
    success: true,
    message: 'Password reset instructions generated successfully.',
    ...(process.env.NODE_ENV !== 'production' ? { resetToken, resetUrl } : {}),
  });
});

// @desc    Reset password using token
// @route   POST /api/auth/reset-password/:token
// @access  Public
const resetPassword = asyncHandler(async (req, res) => {
  const hashedToken = crypto
    .createHash('sha256')
    .update(req.params.token)
    .digest('hex');

  const user = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpire: { $gt: Date.now() },
  }).select('+password');

  if (!user) {
    return res.status(400).json({
      success: false,
      message: 'Password reset token is invalid or has expired.',
    });
  }

  user.password = req.body.password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpire = undefined;
  await user.save();

  const token = generateToken(user._id, user.role);

  res.json({
    success: true,
    message: 'Password has been reset successfully.',
    token,
    user: user.toJSON(),
  });
});

module.exports = { register, login, getMe, forgotPassword, resetPassword };
