const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');
const LandListing = require('../models/LandListing');
const LeaseRequest = require('../models/LeaseRequest');
const Complaint = require('../models/Complaint');
const ContactMessage = require('../models/ContactMessage');
const { asyncHandler, escapeRegex } = require('../utils/helpers');
const { createNotification } = require('../utils/notify');

// @desc    Get comprehensive platform statistics from MongoDB
// @route   GET /api/admin/stats
// @access  Private (admin)
const getDashboardStats = asyncHandler(async (_req, res) => {
  const [
    totalUsers,
    totalFarmers,
    totalCustomers,
    totalBusinesses,
    totalGoshalas,
    totalLandowners,
    totalProducts,
    activeProducts,
    totalOrders,
    pendingOrders,
    deliveredOrders,
    totalLands,
    availableLands,
    pendingLeaseRequests,
    totalLeaseRequests,
    openComplaints,
    totalComplaints,
    unreadContacts,
    revenueAgg,
    ordersByStatusAgg,
    productsByCategoryAgg,
    recentUsers,
    recentOrders,
    recentComplaints,
  ] = await Promise.all([
    User.countDocuments({}),
    User.countDocuments({ role: 'farmer' }),
    User.countDocuments({ role: 'customer' }),
    User.countDocuments({ role: 'business' }),
    User.countDocuments({ role: 'goshala' }),
    User.countDocuments({ role: 'landowner' }),
    Product.countDocuments({}),
    Product.countDocuments({ isAvailable: true, isApproved: true }),
    Order.countDocuments({}),
    Order.countDocuments({ status: 'Pending' }),
    Order.countDocuments({ status: 'Delivered' }),
    LandListing.countDocuments({}),
    LandListing.countDocuments({ isAvailable: true, isApproved: true }),
    LeaseRequest.countDocuments({ status: 'Pending' }),
    LeaseRequest.countDocuments({}),
    Complaint.countDocuments({ status: { $in: ['Open', 'In Review'] } }),
    Complaint.countDocuments({}),
    ContactMessage.countDocuments({ isRead: false }),
    Order.aggregate([
      { $match: { status: { $ne: 'Cancelled' } } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } },
    ]),
    Order.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Product.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
    User.find({}).select('name email role isActive createdAt').sort({ createdAt: -1 }).limit(6),
    Order.find({})
      .populate('buyer', 'name role')
      .populate('seller', 'name role')
      .sort({ createdAt: -1 })
      .limit(6),
    Complaint.find({})
      .populate('user', 'name role')
      .sort({ createdAt: -1 })
      .limit(5),
  ]);

  const totalRevenue = revenueAgg[0]?.total || 0;

  res.json({
    success: true,
    stats: {
      totalUsers,
      totalFarmers,
      totalCustomers,
      totalBusinesses,
      totalGoshalas,
      totalLandowners,
      totalProducts,
      activeProducts,
      totalOrders,
      pendingOrders,
      deliveredOrders,
      totalRevenue,
      totalLands,
      availableLands,
      pendingLeaseRequests,
      totalLeaseRequests,
      openComplaints,
      totalComplaints,
      unreadContacts,
    },
    charts: {
      ordersByStatus: ordersByStatusAgg.map((row) => ({ status: row._id, count: row.count })),
      productsByCategory: productsByCategoryAgg.map((row) => ({
        category: row._id,
        count: row.count,
      })),
    },
    recentActivity: {
      users: recentUsers,
      orders: recentOrders,
      complaints: recentComplaints,
    },
  });
});

// @desc    Get all users with optional filters
// @route   GET /api/admin/users
// @access  Private (admin)
const getAllUsers = asyncHandler(async (req, res) => {
  const { role, search, status } = req.query;
  const filter = {};
  if (role && role !== 'All') filter.role = role;
  if (status === 'active') filter.isActive = true;
  if (status === 'inactive') filter.isActive = false;

  if (search) {
    const regex = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [{ name: regex }, { email: regex }, { organizationName: regex }];
  }

  const users = await User.find(filter).sort({ createdAt: -1 });
  res.json({ success: true, users });
});

// @desc    Activate or deactivate a user
// @route   PATCH /api/admin/users/:id/status
// @access  Private (admin)
const toggleUserStatus = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found.' });
  }

  if (user._id.toString() === req.user._id.toString()) {
    return res.status(400).json({ success: false, message: 'You cannot deactivate your own account.' });
  }

  user.isActive = req.body.isActive !== undefined ? Boolean(req.body.isActive) : !user.isActive;
  await user.save();

  res.json({
    success: true,
    message: `User ${user.isActive ? 'activated' : 'deactivated'} successfully.`,
    user: user.toJSON(),
  });
});

// @desc    Get all products for admin moderation
// @route   GET /api/admin/products
// @access  Private (admin)
const getAllProducts = asyncHandler(async (req, res) => {
  const { approvalStatus, search } = req.query;
  const filter = {};
  if (approvalStatus && approvalStatus !== 'All') filter.approvalStatus = approvalStatus;
  if (search) {
    const regex = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [{ name: regex }, { category: regex }];
  }

  const products = await Product.find(filter)
    .populate('seller', 'name email role')
    .sort({ createdAt: -1 });

  res.json({ success: true, products });
});

// @desc    Approve, reject, or deactivate a product listing
// @route   PATCH /api/admin/products/:id/approval
// @access  Private (admin)
const updateProductApproval = asyncHandler(async (req, res) => {
  const { approvalStatus, note = '' } = req.body;
  if (!['approved', 'pending', 'rejected'].includes(approvalStatus)) {
    return res.status(400).json({ success: false, message: 'Invalid approval status.' });
  }

  const product = await Product.findById(req.params.id);
  if (!product) {
    return res.status(404).json({ success: false, message: 'Product not found.' });
  }

  product.approvalStatus = approvalStatus;
  product.isApproved = approvalStatus === 'approved';
  if (approvalStatus === 'rejected') {
    product.isAvailable = false;
  }
  await product.save();

  await createNotification({
    recipient: product.seller,
    title: `Product Listing ${approvalStatus === 'approved' ? 'Approved' : 'Flagged / Deactivated'}`,
    message: `Your listing "${product.name}" is now marked as ${approvalStatus}.${note ? ` Reason: ${note}` : ''}`,
    type: 'product',
    link: '/dashboard/farmer?tab=products',
  });

  res.json({
    success: true,
    message: `Product marked as ${approvalStatus}.`,
    product,
  });
});

// @desc    Get all orders
// @route   GET /api/admin/orders
// @access  Private (admin)
const getAllOrders = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.status && req.query.status !== 'All') filter.status = req.query.status;

  const orders = await Order.find(filter)
    .populate('buyer', 'name email role')
    .populate('seller', 'name email role')
    .sort({ createdAt: -1 });

  res.json({ success: true, orders });
});

// @desc    Get all land listings & lease requests
// @route   GET /api/admin/lands
// @access  Private (admin)
const getAllLands = asyncHandler(async (_req, res) => {
  const [lands, leaseRequests] = await Promise.all([
    LandListing.find({}).populate('owner', 'name email phone').sort({ createdAt: -1 }),
    LeaseRequest.find({})
      .populate('land', 'title location acreage')
      .populate('farmer', 'name email role')
      .populate('owner', 'name email')
      .sort({ createdAt: -1 }),
  ]);
  res.json({ success: true, lands, leaseRequests });
});

// @desc    Approve or reject a land listing
// @route   PATCH /api/admin/lands/:id/approval
// @access  Private (admin)
const updateLandApproval = asyncHandler(async (req, res) => {
  const { approvalStatus } = req.body;
  if (!['approved', 'pending', 'rejected'].includes(approvalStatus)) {
    return res.status(400).json({ success: false, message: 'Invalid approval status.' });
  }

  const land = await LandListing.findById(req.params.id);
  if (!land) {
    return res.status(404).json({ success: false, message: 'Land listing not found.' });
  }

  land.approvalStatus = approvalStatus;
  land.isApproved = approvalStatus === 'approved';
  await land.save();

  await createNotification({
    recipient: land.owner,
    title: `Land Listing ${approvalStatus}`,
    message: `Your listing "${land.title}" has been ${approvalStatus} by an administrator.`,
    type: 'lease',
    link: '/dashboard/landowner',
  });

  res.json({ success: true, message: `Land listing ${approvalStatus}.`, land });
});

// @desc    Get contact inquiries
// @route   GET /api/admin/contacts
// @access  Private (admin)
const getContactMessages = asyncHandler(async (_req, res) => {
  const messages = await ContactMessage.find({}).sort({ createdAt: -1 });
  res.json({ success: true, messages });
});

// @desc    Mark contact inquiry as read
// @route   PATCH /api/admin/contacts/:id/read
// @access  Private (admin)
const markContactRead = asyncHandler(async (req, res) => {
  const msg = await ContactMessage.findByIdAndUpdate(req.params.id, { isRead: true }, { new: true });
  if (!msg) return res.status(404).json({ success: false, message: 'Message not found.' });
  res.json({ success: true, message: msg });
});

module.exports = {
  getDashboardStats,
  getAllUsers,
  toggleUserStatus,
  getAllProducts,
  updateProductApproval,
  getAllOrders,
  getAllLands,
  updateLandApproval,
  getContactMessages,
  markContactRead,
};
