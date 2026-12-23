const Product = require('../models/Product');
const { asyncHandler, escapeRegex } = require('../utils/helpers');
const { notifyAdmins } = require('../utils/notify');

const parseLocation = (body, fallback = {}) => {
  if (body.location && typeof body.location === 'string') {
    try {
      return JSON.parse(body.location);
    } catch (_e) {
      return { district: body.location, village: '', state: '' };
    }
  }
  return {
    village: body.village ?? body['location[village]'] ?? body.location?.village ?? fallback.village ?? '',
    district: body.district ?? body['location[district]'] ?? body.location?.district ?? fallback.district ?? '',
    state: body.state ?? body['location[state]'] ?? body.location?.state ?? fallback.state ?? '',
  };
};

const parseSpecialOffer = (body, existing = {}) => {
  let raw = body.specialOffer;
  if (typeof raw === 'string') {
    try {
      raw = JSON.parse(raw);
    } catch (_e) {
      raw = null;
    }
  }
  if (!raw && body.offerIsActive === undefined) {
    return existing;
  }
  const source = raw || {
    isActive: body.offerIsActive === 'true' || body.offerIsActive === true,
    type: body.offerType || 'daily',
    discountPercent: Number(body.offerDiscountPercent) || 0,
    label: body.offerLabel || '',
    validUntil: body.offerValidUntil || null,
  };
  return {
    isActive: Boolean(source.isActive),
    type: source.type === 'weekly' ? 'weekly' : 'daily',
    discountPercent: Math.max(0, Math.min(90, Number(source.discountPercent) || 0)),
    label: source.label || '',
    validUntil: source.validUntil ? new Date(source.validUntil) : null,
  };
};

// @desc    Browse & search marketplace products
// @route   GET /api/products
// @access  Public
const getProducts = asyncHandler(async (req, res) => {
  const {
    search,
    category,
    minPrice,
    maxPrice,
    location,
    offersOnly,
    inStockOnly,
    sort = 'newest',
    seller,
    page = 1,
    limit = 100,
  } = req.query;

  const filter = { isApproved: true, approvalStatus: 'approved' };

  if (inStockOnly === 'true') {
    filter.isAvailable = true;
    filter.quantity = { $gt: 0 };
  } else if (req.query.availableOnly !== 'false') {
    filter.isAvailable = true;
  }

  if (category && category !== 'All') {
    filter.category = category;
  }

  if (seller) {
    filter.seller = seller;
  }

  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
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
        { name: sRegex },
        { description: sRegex },
        { category: sRegex },
        { tags: sRegex },
      ],
    });
  }

  if (offersOnly === 'true') {
    filter['specialOffer.isActive'] = true;
    filter['specialOffer.discountPercent'] = { $gt: 0 };
  }

  const sortMap = {
    newest: { createdAt: -1 },
    oldest: { createdAt: 1 },
    price_asc: { price: 1 },
    price_desc: { price: -1 },
    stock_desc: { quantity: -1 },
  };
  const sortBy = sortMap[sort] || sortMap.newest;

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(200, Math.max(1, Number(limit) || 100));
  const skip = (pageNum - 1) * limitNum;

  const [products, total] = await Promise.all([
    Product.find(filter)
      .populate('seller', 'name role organizationName phone location profilePhoto')
      .sort(sortBy)
      .skip(skip)
      .limit(limitNum),
    Product.countDocuments(filter),
  ]);

  res.json({
    success: true,
    products,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      pages: Math.ceil(total / limitNum),
    },
  });
});

// @desc    Get single product details
// @route   GET /api/products/:id
// @access  Public
const getProductById = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id).populate(
    'seller',
    'name role organizationName farmSize phone email bio location profilePhoto createdAt'
  );

  if (!product) {
    return res.status(404).json({ success: false, message: 'Product not found.' });
  }

  res.json({ success: true, product });
});

// @desc    Get logged-in seller's products & inventory summary
// @route   GET /api/products/my-listings
// @access  Private (farmer, goshala, admin)
const getMyProducts = asyncHandler(async (req, res) => {
  const { status, search } = req.query;
  const filter = { seller: req.user._id };

  if (status === 'available') filter.isAvailable = true;
  if (status === 'unavailable') filter.isAvailable = false;
  if (status === 'offers') filter['specialOffer.isActive'] = true;

  if (search) {
    const regex = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [{ name: regex }, { category: regex }];
  }

  const allMine = await Product.find({ seller: req.user._id });
  const stats = {
    total: allMine.length,
    available: allMine.filter((p) => p.isAvailable && p.quantity > 0).length,
    unavailable: allMine.filter((p) => !p.isAvailable || p.quantity === 0).length,
    lowStock: allMine.filter((p) => p.quantity > 0 && p.quantity <= p.lowStockThreshold).length,
    activeOffers: allMine.filter((p) => p.specialOffer?.isActive).length,
  };

  let products = await Product.find(filter).sort({ createdAt: -1 });
  if (status === 'low-stock') {
    products = products.filter((p) => p.quantity > 0 && p.quantity <= p.lowStockThreshold);
  }

  res.json({ success: true, products, stats });
});

// @desc    Create a new product listing
// @route   POST /api/products
// @access  Private (farmer, goshala, admin)
const createProduct = asyncHandler(async (req, res) => {
  const { name, description, category, price, unit, quantity, lowStockThreshold, isAvailable, tags } =
    req.body;

  const uploadedImages = (req.files || []).map((file) => `/uploads/products/${file.filename}`);
  const parsedLocation = parseLocation(req.body, req.user.location);
  const specialOffer = parseSpecialOffer(req.body);

  let parsedTags = [];
  if (Array.isArray(tags)) {
    parsedTags = tags;
  } else if (typeof tags === 'string' && tags.trim()) {
    parsedTags = tags.split(',').map((t) => t.trim()).filter(Boolean);
  }

  const product = await Product.create({
    seller: req.user._id,
    name,
    description,
    category,
    price: Number(price),
    unit: unit || 'kg',
    quantity: Number(quantity),
    lowStockThreshold: lowStockThreshold !== undefined ? Number(lowStockThreshold) : 10,
    location: parsedLocation,
    images: uploadedImages,
    isAvailable: isAvailable === undefined ? true : isAvailable === 'true' || isAvailable === true,
    specialOffer,
    tags: parsedTags,
  });

  await notifyAdmins({
    title: 'New Product Listed',
    message: `${req.user.name} listed "${product.name}" (₹${product.price}/${product.unit}).`,
    type: 'product',
    link: '/dashboard/admin?tab=products',
  });

  res.status(201).json({
    success: true,
    message: 'Product listed successfully.',
    product,
  });
});

// @desc    Update product listing
// @route   PUT /api/products/:id
// @access  Private (owner or admin)
const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    return res.status(404).json({ success: false, message: 'Product not found.' });
  }

  if (product.seller.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'You are not authorized to edit this product.' });
  }

  const { name, description, category, price, unit, quantity, lowStockThreshold, isAvailable, tags } =
    req.body;

  if (name !== undefined) product.name = name;
  if (description !== undefined) product.description = description;
  if (category !== undefined) product.category = category;
  if (price !== undefined) product.price = Number(price);
  if (unit !== undefined) product.unit = unit;
  if (quantity !== undefined) product.quantity = Number(quantity);
  if (lowStockThreshold !== undefined) product.lowStockThreshold = Number(lowStockThreshold);
  if (isAvailable !== undefined) {
    product.isAvailable = isAvailable === 'true' || isAvailable === true;
  }

  product.location = parseLocation(req.body, product.location);

  if (req.body.specialOffer !== undefined || req.body.offerIsActive !== undefined) {
    product.specialOffer = parseSpecialOffer(req.body, product.specialOffer);
  }

  if (tags !== undefined) {
    product.tags = Array.isArray(tags)
      ? tags
      : typeof tags === 'string'
      ? tags.split(',').map((t) => t.trim()).filter(Boolean)
      : product.tags;
  }

  // Handle retained + newly uploaded images
  let existingImages = product.images;
  if (req.body.retainedImages) {
    try {
      const parsed =
        typeof req.body.retainedImages === 'string'
          ? JSON.parse(req.body.retainedImages)
          : req.body.retainedImages;
      if (Array.isArray(parsed)) {
        existingImages = parsed;
      }
    } catch (_e) {
      // Keep existing images if malformed
    }
  }
  const newImages = (req.files || []).map((file) => `/uploads/products/${file.filename}`);
  product.images = [...existingImages, ...newImages].slice(0, 5);

  await product.save();

  res.json({
    success: true,
    message: 'Product updated successfully.',
    product,
  });
});

// @desc    Delete product listing
// @route   DELETE /api/products/:id
// @access  Private (owner or admin)
const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    return res.status(404).json({ success: false, message: 'Product not found.' });
  }

  if (product.seller.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'You are not authorized to delete this product.' });
  }

  await product.deleteOne();

  res.json({
    success: true,
    message: 'Product deleted successfully.',
  });
});

// @desc    Quickly toggle product availability or update inventory/price/offer
// @route   PATCH /api/products/:id/inventory
// @access  Private (owner or admin)
const updateInventory = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    return res.status(404).json({ success: false, message: 'Product not found.' });
  }

  if (product.seller.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Not authorized to update this product.' });
  }

  const { quantity, price, lowStockThreshold, isAvailable, specialOffer } = req.body;

  if (quantity !== undefined) product.quantity = Math.max(0, Number(quantity));
  if (price !== undefined) product.price = Math.max(0, Number(price));
  if (lowStockThreshold !== undefined) product.lowStockThreshold = Math.max(0, Number(lowStockThreshold));
  if (isAvailable !== undefined) product.isAvailable = Boolean(isAvailable);
  if (specialOffer !== undefined) {
    product.specialOffer = {
      isActive: Boolean(specialOffer.isActive),
      type: specialOffer.type === 'weekly' ? 'weekly' : 'daily',
      discountPercent: Math.max(0, Math.min(90, Number(specialOffer.discountPercent) || 0)),
      label: specialOffer.label || '',
      validUntil: specialOffer.validUntil ? new Date(specialOffer.validUntil) : null,
    };
  }

  await product.save();

  res.json({
    success: true,
    message: 'Inventory updated successfully.',
    product,
  });
});

module.exports = {
  getProducts,
  getProductById,
  getMyProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  updateInventory,
};
