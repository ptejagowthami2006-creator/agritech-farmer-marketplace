const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const {
  getLands,
  getLandById,
  getMyLands,
  createLand,
  updateLand,
  deleteLand,
} = require('../controllers/landController');
const { protect, authorize } = require('../middleware/auth');
const { uploadLandImages } = require('../middleware/upload');
const validate = require('../middleware/validate');

router.get('/', getLands);
router.get('/my-listings', protect, authorize('landowner', 'admin'), getMyLands);
router.get('/:id', getLandById);

router.post(
  '/',
  protect,
  authorize('landowner', 'admin'),
  uploadLandImages.array('images', 5),
  [
    body('title').trim().notEmpty().withMessage('Land title is required'),
    body('description').trim().notEmpty().withMessage('Description is required'),
    body('acreage').isFloat({ min: 0.1 }).withMessage('Acreage must be at least 0.1'),
    body('soilType').notEmpty().withMessage('Soil type is required'),
    body('waterAvailability').notEmpty().withMessage('Water availability is required'),
    body('rentalPrice').isFloat({ min: 0 }).withMessage('Rental price must be non-negative'),
  ],
  validate,
  createLand
);

router.put(
  '/:id',
  protect,
  authorize('landowner', 'admin'),
  uploadLandImages.array('images', 5),
  updateLand
);

router.delete('/:id', protect, authorize('landowner', 'admin'), deleteLand);

module.exports = router;
