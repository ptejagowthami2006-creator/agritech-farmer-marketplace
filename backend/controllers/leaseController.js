const LeaseRequest = require('../models/LeaseRequest');
const LandListing = require('../models/LandListing');
const { asyncHandler } = require('../utils/helpers');
const { createNotification, notifyAdmins } = require('../utils/notify');

// @desc    Submit a lease request for agricultural land
// @route   POST /api/leases
// @access  Private (farmer, goshala)
const createLeaseRequest = asyncHandler(async (req, res) => {
  const { landId, durationValue, durationUnit, startDate, proposedPrice, intendedUse, message } =
    req.body;

  const land = await LandListing.findById(landId);
  if (!land || !land.isApproved) {
    return res.status(404).json({ success: false, message: 'Land listing not found.' });
  }

  if (!land.isAvailable) {
    return res.status(400).json({
      success: false,
      message: 'This agricultural land is currently unavailable for lease.',
    });
  }

  if (land.owner.toString() === req.user._id.toString()) {
    return res.status(400).json({
      success: false,
      message: 'You cannot submit a lease request for your own land listing.',
    });
  }

  const existingPending = await LeaseRequest.findOne({
    land: land._id,
    farmer: req.user._id,
    status: 'Pending',
  });
  if (existingPending) {
    return res.status(409).json({
      success: false,
      message: 'You already have a pending lease request for this land.',
    });
  }

  const leaseRequest = await LeaseRequest.create({
    land: land._id,
    farmer: req.user._id,
    owner: land.owner,
    durationValue: Number(durationValue),
    durationUnit: durationUnit || land.rentalPeriod,
    startDate: new Date(startDate),
    proposedPrice: proposedPrice !== undefined ? Number(proposedPrice) : land.rentalPrice,
    intendedUse,
    message: message || '',
    status: 'Pending',
  });

  await createNotification({
    recipient: land.owner,
    title: 'New Land Lease Request',
    message: `${req.user.name} requested to lease "${land.title}" for ${durationValue} ${durationUnit || land.rentalPeriod}(s).`,
    type: 'lease',
    link: '/dashboard/landowner?tab=requests',
  });

  await notifyAdmins({
    title: 'New Lease Request Submitted',
    message: `${req.user.name} applied to lease "${land.title}".`,
    type: 'lease',
    link: '/dashboard/admin?tab=lands',
  });

  res.status(201).json({
    success: true,
    message: 'Lease request submitted successfully.',
    leaseRequest,
  });
});

// @desc    Get farmer's submitted lease requests
// @route   GET /api/leases/my-requests
// @access  Private (farmer, goshala, admin)
const getMyLeaseRequests = asyncHandler(async (req, res) => {
  const requests = await LeaseRequest.find({ farmer: req.user._id })
    .populate('land', 'title location acreage soilType waterAvailability rentalPrice rentalPeriod images isAvailable')
    .populate('owner', 'name phone email location')
    .sort({ createdAt: -1 });

  res.json({ success: true, requests });
});

// @desc    Get incoming lease requests for landowner
// @route   GET /api/leases/incoming
// @access  Private (landowner, admin)
const getIncomingLeaseRequests = asyncHandler(async (req, res) => {
  const filter = { owner: req.user._id };
  if (req.query.status && req.query.status !== 'All') {
    filter.status = req.query.status;
  }

  const requests = await LeaseRequest.find(filter)
    .populate('land', 'title location acreage soilType waterAvailability rentalPrice rentalPeriod images isAvailable')
    .populate('farmer', 'name phone email farmSize organizationName role location')
    .sort({ createdAt: -1 });

  res.json({ success: true, requests });
});

// @desc    Landowner accepts or rejects a lease request
// @route   PATCH /api/leases/:id/respond
// @access  Private (landowner, admin)
const respondToLeaseRequest = asyncHandler(async (req, res) => {
  const { status, ownerResponse = '', markLandUnavailable = false } = req.body;
  if (!['Accepted', 'Rejected'].includes(status)) {
    return res.status(400).json({ success: false, message: 'Status must be Accepted or Rejected.' });
  }

  const request = await LeaseRequest.findById(req.params.id)
    .populate('land', 'title')
    .populate('farmer', 'role');
  if (!request) {
    return res.status(404).json({ success: false, message: 'Lease request not found.' });
  }

  if (request.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Not authorized to respond to this request.' });
  }

  if (request.status !== 'Pending') {
    return res.status(400).json({
      success: false,
      message: `Cannot respond to a lease request that is already ${request.status}.`,
    });
  }

  request.status = status;
  request.ownerResponse = ownerResponse;
  await request.save();

  if (status === 'Accepted' && markLandUnavailable) {
    await LandListing.findByIdAndUpdate(request.land._id, { isAvailable: false });
  }

  const applicantDashboard = request.farmer?.role === 'goshala' ? 'goshala' : 'farmer';
  await createNotification({
    recipient: request.farmer?._id || request.farmer,
    title: `Lease Request ${status}`,
    message: `Your lease request for "${request.land.title}" was ${status.toLowerCase()} by the landowner.${ownerResponse ? ` Note: ${ownerResponse}` : ''}`,
    type: 'lease',
    link: `/dashboard/${applicantDashboard}?tab=leases`,
  });

  res.json({
    success: true,
    message: `Lease request ${status.toLowerCase()} successfully.`,
    leaseRequest: request,
  });
});

// @desc    Farmer cancels a pending lease request
// @route   PATCH /api/leases/:id/cancel
// @access  Private (farmer, goshala)
const cancelLeaseRequest = asyncHandler(async (req, res) => {
  const request = await LeaseRequest.findById(req.params.id);
  if (!request) {
    return res.status(404).json({ success: false, message: 'Lease request not found.' });
  }

  if (request.farmer.toString() !== req.user._id.toString()) {
    return res.status(403).json({ success: false, message: 'Not authorized to cancel this request.' });
  }

  if (request.status !== 'Pending') {
    return res.status(400).json({ success: false, message: 'Only pending requests can be cancelled.' });
  }

  request.status = 'Cancelled';
  await request.save();

  res.json({ success: true, message: 'Lease request cancelled.', leaseRequest: request });
});

module.exports = {
  createLeaseRequest,
  getMyLeaseRequests,
  getIncomingLeaseRequests,
  respondToLeaseRequest,
  cancelLeaseRequest,
};
