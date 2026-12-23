const Complaint = require('../models/Complaint');
const { asyncHandler, generateTicketNumber } = require('../utils/helpers');
const { createNotification, notifyAdmins } = require('../utils/notify');

// @desc    Submit a complaint
// @route   POST /api/complaints
// @access  Private
const createComplaint = asyncHandler(async (req, res) => {
  const { category, subject, description, priority, relatedOrder, relatedProduct, relatedLand } =
    req.body;

  const complaint = await Complaint.create({
    ticketNumber: generateTicketNumber(),
    user: req.user._id,
    category,
    subject,
    description,
    priority: priority || 'Medium',
    relatedOrder: relatedOrder || null,
    relatedProduct: relatedProduct || null,
    relatedLand: relatedLand || null,
    status: 'Open',
  });

  await notifyAdmins({
    title: `New Complaint: ${complaint.ticketNumber}`,
    message: `${req.user.name} (${req.user.role}) submitted a ${complaint.category} complaint: "${complaint.subject}".`,
    type: 'complaint',
    link: '/dashboard/admin?tab=complaints',
  });

  res.status(201).json({
    success: true,
    message: `Complaint submitted successfully. Ticket ID: ${complaint.ticketNumber}`,
    complaint,
  });
});

// @desc    Get current user's complaints
// @route   GET /api/complaints/my-complaints
// @access  Private
const getMyComplaints = asyncHandler(async (req, res) => {
  const complaints = await Complaint.find({ user: req.user._id })
    .populate('relatedOrder', 'orderNumber status')
    .populate('relatedProduct', 'name')
    .populate('relatedLand', 'title')
    .sort({ createdAt: -1 });

  res.json({ success: true, complaints });
});

// @desc    Get all complaints (Admin)
// @route   GET /api/complaints
// @access  Private (admin)
const getAllComplaints = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.status && req.query.status !== 'All') filter.status = req.query.status;
  if (req.query.category && req.query.category !== 'All') filter.category = req.query.category;

  const complaints = await Complaint.find(filter)
    .populate('user', 'name email role phone')
    .populate('resolvedBy', 'name')
    .populate('relatedOrder', 'orderNumber')
    .populate('relatedProduct', 'name')
    .populate('relatedLand', 'title')
    .sort({ createdAt: -1 });

  res.json({ success: true, complaints });
});

// @desc    Update complaint status & remarks (Admin)
// @route   PATCH /api/complaints/:id
// @access  Private (admin)
const updateComplaint = asyncHandler(async (req, res) => {
  const { status, adminRemarks } = req.body;
  const complaint = await Complaint.findById(req.params.id);

  if (!complaint) {
    return res.status(404).json({ success: false, message: 'Complaint not found.' });
  }

  if (status) complaint.status = status;
  if (adminRemarks !== undefined) complaint.adminRemarks = adminRemarks;

  if (['Resolved', 'Closed'].includes(complaint.status)) {
    complaint.resolvedBy = req.user._id;
    complaint.resolvedAt = new Date();
  }

  await complaint.save();

  await createNotification({
    recipient: complaint.user,
    title: `Complaint ${complaint.ticketNumber} Updated`,
    message: `Status changed to "${complaint.status}".${adminRemarks ? ` Admin remarks: ${adminRemarks}` : ''}`,
    type: 'complaint',
    link: '/complaints',
  });

  res.json({
    success: true,
    message: 'Complaint status updated successfully.',
    complaint,
  });
});

module.exports = { createComplaint, getMyComplaints, getAllComplaints, updateComplaint };
