const LandListing = require('../models/LandListing');
const { asyncHandler, escapeRegex } = require('../utils/helpers');
const { notifyAdmins } = require('../utils/notify');

const parseLandLocation = (body, fallback = {}) => {
  if (body.location && typeof body.location === 'string') {
    try {
      return JSON.parse(body.location);
    } catch (_e) {
      return { address: '', village: '', district: body.location, state: fallback.state || '' };
    }
  }
  return {
    address: body.address ?? body.location?.address ?? fallback.address ?? '',
    village: body.village ?? body.location?.village ?? fallback.village ?? '',
    district: body.district ?? body.location?.district ?? fallback.district ?? '',
    state: body.state ?? body.location?.state ?? fallback.state ?? '',
  };
};

// @desc    Browse & search available land listings
// @route   GET /api/lands
// @access  Public
const getLands = asyncHandler(async (req, res) => {
  const {
    search,
    location,
    landType,
    soilType,
    waterAvailability,
    minAcreage,
    maxAcreage,
    minPrice,
    maxPrice,
    rentalPeriod,
    sort = 'newest',
    page = 1,
    limit = 50,
  } = req.query;

  const filter = { isApproved: true, approvalStatus: 'approved' };
  if (req.query.availableOnly !== 'false') {
    filter.isAvailable = true;
  }

  if (landType && landType !== 'All') filter.landType = landType;
  if (soilType && soilType !== 'All') filter.soilType = soilType;
  if (waterAvailability && waterAvailability !== 'All') filter.waterAvailability = waterAvailability;
  if (rentalPeriod && rentalPeriod !== 'All') filter.rentalPeriod = rentalPeriod;

  if (minAcreage || maxAcreage) {
    filter.acreage = {};
    if (minAcreage) filter.acreage.$gte = Number(minAcreage);
    if (maxAcreage) filter.acreage.$lte = Number(maxAcreage);
  }

  if (minPrice || maxPrice) {
    filter.rentalPrice = {};
    if (minPrice) filter.rentalPrice.$gte = Number(minPrice);
    if (maxPrice) filter.rentalPrice.$lte = Number(maxPrice);
  }

  if (location) {
    const locRegex = new RegExp(escapeRegex(location.trim()), 'i');
    filter.$and = filter.$and || [];
    filter.$and.push({
      $or: [
        { 'location.village': locRegex },
        { 'location.district': locRegex },
        { 'location.state': locRegex },
      ],
    });
  }

  if (search) {
    const sRegex = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$and = filter.$and || [];
    filter.$and.push({
      $or: [
        { title: sRegex },
        { description: sRegex },
        { soilType: sRegex },
        { 'location.district': sRegex },
        { 'location.state': sRegex },
      ],
    });
  }

  const sortMap = {
    newest: { createdAt: -1 },
    price_asc: { rentalPrice: 1 },
    price_desc: { rentalPrice: -1 },
    acreage_desc: { acreage: -1 },
    acreage_asc: { acreage: 1 },
  };

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(100, Math.max(1, Number(limit) || 50));
  const skip = (pageNum - 1) * limitNum;

  const [lands, total] = await Promise.all([
    LandListing.find(filter)
      .populate('owner', 'name phone email role location profilePhoto')
      .sort(sortMap[sort] || sortMap.newest)
      .skip(skip)
      .limit(limitNum),
    LandListing.countDocuments(filter),
  ]);

  res.json({
    success: true,
    lands,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      pages: Math.ceil(total / limitNum),
    },
  });
});

// @desc    Get single land listing details
// @route   GET /api/lands/:id
// @access  Public
const getLandById = asyncHandler(async (req, res) => {
  const land = await LandListing.findById(req.params.id).populate(
    'owner',
    'name phone email role bio location profilePhoto createdAt'
  );

  if (!land) {
    return res.status(404).json({ success: false, message: 'Land listing not found.' });
  }

  res.json({ success: true, land });
});

// @desc    Get logged-in landowner's listings
// @route   GET /api/lands/my-listings
// @access  Private (landowner, admin)
const getMyLands = asyncHandler(async (req, res) => {
  const lands = await LandListing.find({ owner: req.user._id }).sort({ createdAt: -1 });
  res.json({ success: true, lands });
});

// @desc    Create new land listing
// @route   POST /api/lands
// @access  Private (landowner, admin)
const createLand = asyncHandler(async (req, res) => {
  const {
    title,
    description,
    acreage,
    soilType,
    waterAvailability,
    rentalPrice,
    rentalPeriod,
    amenities,
    isAvailable,
  } = req.body;

  const uploadedImages = (req.files || []).map((file) => `/uploads/lands/${file.filename}`);
  const location = parseLandLocation(req.body, req.user.location);

  let parsedAmenities = [];
  if (Array.isArray(amenities)) parsedAmenities = amenities;
  else if (typeof amenities === 'string' && amenities.trim()) {
    parsedAmenities = amenities.split(',').map((a) => a.trim()).filter(Boolean);
  }

  const land = await LandListing.create({
    owner: req.user._id,
    title,
    description,
    location,
    acreage: Number(acreage),
    soilType,
    waterAvailability,
    rentalPrice: Number(rentalPrice),
    rentalPeriod: rentalPeriod || 'year',
    images: uploadedImages,
    amenities: parsedAmenities,
    isAvailable: isAvailable === undefined ? true : isAvailable === 'true' || isAvailable === true,
  });

  await notifyAdmins({
    title: 'New Land Listing Added',
    message: `${req.user.name} listed "${land.title}" (${land.acreage} acres in ${land.location.district}).`,
    type: 'lease',
    link: '/dashboard/admin?tab=lands',
  });

  res.status(201).json({
    success: true,
    message: 'Land listing created successfully.',
    land,
  });
});

// @desc    Update land listing
// @route   PUT /api/lands/:id
// @access  Private (owner or admin)
const updateLand = asyncHandler(async (req, res) => {
  const land = await LandListing.findById(req.params.id);
  if (!land) {
    return res.status(404).json({ success: false, message: 'Land listing not found.' });
  }

  if (land.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Not authorized to update this listing.' });
  }

  const {
    title,
    description,
    acreage,
    soilType,
    waterAvailability,
    rentalPrice,
    rentalPeriod,
    amenities,
    isAvailable,
  } = req.body;

  if (title !== undefined) land.title = title;
  if (description !== undefined) land.description = description;
  if (acreage !== undefined) land.acreage = Number(acreage);
  if (soilType !== undefined) land.soilType = soilType;
  if (waterAvailability !== undefined) land.waterAvailability = waterAvailability;
  if (rentalPrice !== undefined) land.rentalPrice = Number(rentalPrice);
  if (rentalPeriod !== undefined) land.rentalPeriod = rentalPeriod;
  if (isAvailable !== undefined) land.isAvailable = isAvailable === 'true' || isAvailable === true;

  land.location = parseLandLocation(req.body, land.location);

  if (amenities !== undefined) {
    land.amenities = Array.isArray(amenities)
      ? amenities
      : typeof amenities === 'string'
      ? amenities.split(',').map((a) => a.trim()).filter(Boolean)
      : land.amenities;
  }

  let existingImages = land.images;
  if (req.body.retainedImages) {
    try {
      const parsed =
        typeof req.body.retainedImages === 'string'
          ? JSON.parse(req.body.retainedImages)
          : req.body.retainedImages;
      if (Array.isArray(parsed)) existingImages = parsed;
    } catch (_e) {
      // Keep existing images
    }
  }
  const newImages = (req.files || []).map((file) => `/uploads/lands/${file.filename}`);
  land.images = [...existingImages, ...newImages].slice(0, 5);

  await land.save();

  res.json({
    success: true,
    message: 'Land listing updated successfully.',
    land,
  });
});

// @desc    Delete land listing
// @route   DELETE /api/lands/:id
// @access  Private (owner or admin)
const deleteLand = asyncHandler(async (req, res) => {
  const land = await LandListing.findById(req.params.id);
  if (!land) {
    return res.status(404).json({ success: false, message: 'Land listing not found.' });
  }

  if (land.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Not authorized to delete this listing.' });
  }

  await land.deleteOne();

  res.json({
    success: true,
    message: 'Land listing deleted successfully.',
  });
});

module.exports = { getLands, getLandById, getMyLands, createLand, updateLand, deleteLand };
