const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const {
  createOrder,
  getMyOrders,
  getIncomingOrders,
  getOrderById,
  updateOrderStatus,
} = require('../controllers/orderController');
const { protect, authorize } = require('../middleware/auth');
const { ORDER_STATUSES } = require('../models/Order');
const validate = require('../middleware/validate');

router.post(
  '/',
  protect,
  authorize('customer', 'business', 'goshala', 'farmer', 'admin'),
  [
    body('items').isArray({ min: 1 }).withMessage('Order must include at least one item'),
    body('shippingAddress.fullName').trim().notEmpty().withMessage('Recipient name is required'),
    body('shippingAddress.phone').trim().notEmpty().withMessage('Contact phone number is required'),
    body('shippingAddress.address').trim().notEmpty().withMessage('Delivery address is required'),
    body('shippingAddress.district').trim().notEmpty().withMessage('District is required'),
    body('shippingAddress.state').trim().notEmpty().withMessage('State is required'),
    body('shippingAddress.pincode').trim().notEmpty().withMessage('Pincode is required'),
  ],
  validate,
  createOrder
);

router.get('/my-orders', protect, getMyOrders);
router.get('/incoming', protect, authorize('farmer', 'goshala', 'admin'), getIncomingOrders);
router.get('/:id', protect, getOrderById);
router.patch(
  '/:id/status',
  protect,
  [body('status').isIn(ORDER_STATUSES).withMessage('Invalid order status')],
  validate,
  updateOrderStatus
);

module.exports = router;
