const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const { updateProfile, uploadPhoto, changePassword, getPublicUser } = require('../controllers/userController');
const { protect } = require('../middleware/auth');
const { uploadProfilePhoto } = require('../middleware/upload');
const validate = require('../middleware/validate');

router.get('/:id/public', getPublicUser);
router.put('/profile', protect, updateProfile);
router.post('/profile/photo', protect, uploadProfilePhoto.single('photo'), uploadPhoto);
router.put(
  '/change-password',
  protect,
  [
    body('currentPassword').notEmpty().withMessage('Current password is required'),
    body('newPassword').isLength({ min: 6 }).withMessage('New password must be at least 6 characters'),
  ],
  validate,
  changePassword
);

module.exports = router;
