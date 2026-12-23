const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const {
  createLeaseRequest,
  getMyLeaseRequests,
  getIncomingLeaseRequests,
  respondToLeaseRequest,
  cancelLeaseRequest,
} = require('../controllers/leaseController');
const { protect, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');

router.post(
  '/',
  protect,
  authorize('farmer', 'goshala'),
  [
    body('landId').notEmpty().withMessage('Land listing ID is required'),
    body('durationValue').isInt({ min: 1 }).withMessage('Duration must be at least 1'),
    body('startDate').notEmpty().withMessage('Preferred start date is required'),
    body('intendedUse').trim().notEmpty().withMessage('Intended crop/use is required'),
  ],
  validate,
  createLeaseRequest
);

router.get('/my-requests', protect, authorize('farmer', 'goshala', 'admin'), getMyLeaseRequests);
router.get('/incoming', protect, authorize('landowner', 'admin'), getIncomingLeaseRequests);
router.patch('/:id/respond', protect, authorize('landowner', 'admin'), respondToLeaseRequest);
router.patch('/:id/cancel', protect, authorize('farmer', 'goshala'), cancelLeaseRequest);

module.exports = router;
