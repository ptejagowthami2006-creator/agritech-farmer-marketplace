const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const {
  getProducts,
  getProductById,
  getMyProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  updateInventory,
} = require('../controllers/productController');
const { protect, authorize } = require('../middleware/auth');
const { uploadProductImages } = require('../middleware/upload');
const validate = require('../middleware/validate');

router.get('/', getProducts);
router.get('/my-listings', protect, authorize('farmer', 'goshala', 'admin'), getMyProducts);
router.get('/:id', getProductById);

router.post(
  '/',
  protect,
  authorize('farmer', 'goshala', 'admin'),
  uploadProductImages.array('images', 5),
  [
    body('name').trim().notEmpty().withMessage('Product name is required'),
    body('description').trim().notEmpty().withMessage('Product description is required'),
    body('category').notEmpty().withMessage('Product category is required'),
    body('price').isFloat({ min: 0 }).withMessage('Price must be a non-negative number'),
    body('quantity').isFloat({ min: 0 }).withMessage('Quantity must be a non-negative number'),
  ],
  validate,
  createProduct
);

router.put(
  '/:id',
  protect,
  authorize('farmer', 'goshala', 'admin'),
  uploadProductImages.array('images', 5),
  updateProduct
);

router.patch(
  '/:id/inventory',
  protect,
  authorize('farmer', 'goshala', 'admin'),
  updateInventory
);

router.delete('/:id', protect, authorize('farmer', 'goshala', 'admin'), deleteProduct);

module.exports = router;
