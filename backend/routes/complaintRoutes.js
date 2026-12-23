const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const {
  createComplaint,
  getMyComplaints,
  getAllComplaints,
  updateComplaint,
} = require('../controllers/complaintController');
const { protect, authorize } = require('../middleware/auth');
const { COMPLAINT_CATEGORIES, COMPLAINT_STATUSES } = require('../models/Complaint');
const validate = require('../middleware/validate');

router.post(
  '/',
  protect,
  [
    body('category').isIn(COMPLAINT_CATEGORIES).withMessage('Select a valid complaint category'),
    body('subject').trim().notEmpty().withMessage('Complaint subject is required'),
    body('description').trim().isLength({ min: 10 }).withMessage('Please provide at least 10 characters describing the issue'),
  ],
  validate,
  createComplaint
);

router.get('/my-complaints', protect, getMyComplaints);
router.get('/', protect, authorize('admin'), getAllComplaints);
router.patch(
  '/:id',
  protect,
  authorize('admin'),
  [
    body('status').optional().isIn(COMPLAINT_STATUSES).withMessage('Invalid complaint status'),
  ],
  validate,
  updateComplaint
);

module.exports = router;
