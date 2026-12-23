const fs = require('fs');
const path = require('path');
const User = require('../models/User');
const { asyncHandler } = require('../utils/helpers');

// @desc    Update own profile information
// @route   PUT /api/users/profile
// @access  Private
const updateProfile = asyncHandler(async (req, res) => {
  const { name, phone, organizationName, farmSize, bio, location } = req.body;

  const user = await User.findById(req.user._id);
  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found.' });
  }

  if (name !== undefined) user.name = name;
  if (phone !== undefined) user.phone = phone;
  if (organizationName !== undefined) user.organizationName = organizationName;
  if (farmSize !== undefined) user.farmSize = farmSize;
  if (bio !== undefined) user.bio = bio;
  if (location && typeof location === 'object') {
    user.location = {
      address: location.address ?? user.location.address,
      village: location.village ?? user.location.village,
      district: location.district ?? user.location.district,
      state: location.state ?? user.location.state,
      pincode: location.pincode ?? user.location.pincode,
    };
  }

  await user.save();

  res.json({
    success: true,
    message: 'Profile updated successfully.',
    user: user.toJSON(),
  });
});

// @desc    Upload profile photo
// @route   POST /api/users/profile/photo
// @access  Private
const uploadPhoto = asyncHandler(async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'Please select an image file to upload.' });
  }

  const user = await User.findById(req.user._id);
  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found.' });
  }

  // Delete old uploaded photo if stored locally
  if (user.profilePhoto && user.profilePhoto.startsWith('/uploads/profiles/')) {
    const oldPath = path.join(__dirname, '..', user.profilePhoto);
    if (fs.existsSync(oldPath)) {
      fs.unlink(oldPath, () => {});
    }
  }

  user.profilePhoto = `/uploads/profiles/${req.file.filename}`;
  await user.save();

  res.json({
    success: true,
    message: 'Profile photo updated successfully.',
    profilePhoto: user.profilePhoto,
    user: user.toJSON(),
  });
});

// @desc    Change password
// @route   PUT /api/users/change-password
// @access  Private
const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');

  const isMatch = await user.matchPassword(currentPassword);
  if (!isMatch) {
    return res.status(400).json({ success: false, message: 'Current password is incorrect.' });
  }

  user.password = newPassword;
  await user.save();

  res.json({
    success: true,
    message: 'Password changed successfully.',
  });
});

// @desc    Get public profile summary of a farmer/landowner/seller
// @route   GET /api/users/:id/public
// @access  Public
const getPublicUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select(
    'name role organizationName farmSize bio location profilePhoto createdAt'
  );
  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found.' });
  }

  res.json({ success: true, user });
});

module.exports = { updateProfile, uploadPhoto, changePassword, getPublicUser };
