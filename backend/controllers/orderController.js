const Order = require('../models/Order');
const Product = require('../models/Product');
const { asyncHandler, generateOrderNumber } = require('../utils/helpers');
const { createNotification, notifyAdmins } = require('../utils/notify');

const ALLOWED_SELLER_TRANSITIONS = {
  Pending: ['Accepted', 'Cancelled'],
  Accepted: ['Processing', 'Shipped', 'Cancelled'],
  Processing: ['Shipped', 'Delivered', 'Cancelled'],
  Shipped: ['Delivered'],
  Delivered: [],
  Cancelled: [],
};

// @desc    Place one or more orders (auto-split by seller)
// @route   POST /api/orders
// @access  Private (customer, business, goshala, farmer)
const createOrder = asyncHandler(async (req, res) => {
  const { items, shippingAddress, paymentMethod = 'COD', buyerNotes = '' } = req.body;

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ success: false, message: 'Order must contain at least one product.' });
  }

  // Group items by seller
  const sellerGroups = new Map();
  const stockUpdates = [];

  for (const item of items) {
    const qty = Number(item.quantity);
    if (!qty || qty < 1) {
      return res.status(400).json({ success: false, message: 'Invalid quantity specified.' });
    }

    const product = await Product.findById(item.productId || item.product);
    if (!product || !product.isApproved) {
      return res.status(404).json({ success: false, message: 'One or more products were not found.' });
    }

    if (product.seller.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: `You cannot place an order for your own product (${product.name}).`,
      });
    }

    if (!product.isAvailable || product.quantity < qty) {
      return res.status(400).json({
        success: false,
        message: `Insufficient stock for "${product.name}". Available: ${product.quantity} ${product.unit}.`,
      });
    }

    const unitPrice = product.discountedPrice;
    const subtotal = Math.round(unitPrice * qty * 100) / 100;
    const sellerId = product.seller.toString();

    if (!sellerGroups.has(sellerId)) {
      sellerGroups.set(sellerId, []);
    }

    sellerGroups.get(sellerId).push({
      product: product._id,
      name: product.name,
      image: product.images?.[0] || '',
      price: unitPrice,
      originalPrice: product.price,
      unit: product.unit,
      quantity: qty,
      subtotal,
    });

    stockUpdates.push({ product, qty });
  }

  // Deduct stock
  for (const { product, qty } of stockUpdates) {
    product.quantity -= qty;
    if (product.quantity === 0) {
      product.isAvailable = false;
    }
    await product.save();
  }

  const createdOrders = [];
  for (const [sellerId, orderItems] of sellerGroups.entries()) {
    const totalAmount = Math.round(orderItems.reduce((sum, i) => sum + i.subtotal, 0) * 100) / 100;
    const orderNumber = generateOrderNumber();

    const order = await Order.create({
      orderNumber,
      buyer: req.user._id,
      seller: sellerId,
      items: orderItems,
      totalAmount,
      shippingAddress,
      paymentMethod,
      status: 'Pending',
      buyerNotes,
      statusHistory: [
        {
          status: 'Pending',
          note: 'Order placed by buyer',
          updatedBy: req.user._id,
          updatedAt: new Date(),
        },
      ],
    });

    createdOrders.push(order);

    await createNotification({
      recipient: sellerId,
      title: 'New Order Received',
      message: `${req.user.name} placed order ${order.orderNumber} worth ₹${totalAmount.toLocaleString('en-IN')}.`,
      type: 'order',
      link: `/orders/${order._id}`,
    });

    await createNotification({
      recipient: req.user._id,
      title: 'Order Placed Successfully',
      message: `Your order ${order.orderNumber} (₹${totalAmount.toLocaleString('en-IN')}) is pending seller confirmation.`,
      type: 'order',
      link: `/dashboard/${req.user.role}?tab=orders`,
    });
  }

  await notifyAdmins({
    title: 'New Marketplace Order',
    message: `${createdOrders.length} order(s) placed by ${req.user.name}.`,
    type: 'order',
    link: '/dashboard/admin?tab=orders',
  });

  res.status(201).json({
    success: true,
    message: `${createdOrders.length > 1 ? `${createdOrders.length} orders` : 'Order'} placed successfully.`,
    orders: createdOrders,
    order: createdOrders[0],
  });
});

// @desc    Get buyer's order history
// @route   GET /api/orders/my-orders
// @access  Private
const getMyOrders = asyncHandler(async (req, res) => {
  const filter = { buyer: req.user._id };
  if (req.query.status && req.query.status !== 'All') {
    filter.status = req.query.status;
  }

  const orders = await Order.find(filter)
    .populate('seller', 'name phone organizationName location role')
    .sort({ createdAt: -1 });

  res.json({ success: true, orders });
});

// @desc    Get incoming orders for a seller (farmer/goshala)
// @route   GET /api/orders/incoming
// @access  Private (farmer, goshala, admin)
const getIncomingOrders = asyncHandler(async (req, res) => {
  const filter = { seller: req.user._id };
  if (req.query.status && req.query.status !== 'All') {
    filter.status = req.query.status;
  }

  const orders = await Order.find(filter)
    .populate('buyer', 'name phone email organizationName role location')
    .sort({ createdAt: -1 });

  res.json({ success: true, orders });
});

// @desc    Get single order by ID
// @route   GET /api/orders/:id
// @access  Private (buyer, seller, or admin)
const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id)
    .populate('buyer', 'name email phone organizationName role location')
    .populate('seller', 'name email phone organizationName role location')
    .populate('statusHistory.updatedBy', 'name role');

  if (!order) {
    return res.status(404).json({ success: false, message: 'Order not found.' });
  }

  const isBuyer = order.buyer._id.toString() === req.user._id.toString();
  const isSeller = order.seller._id.toString() === req.user._id.toString();
  if (!isBuyer && !isSeller && req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Not authorized to view this order.' });
  }

  res.json({ success: true, order });
});

// @desc    Update order status
// @route   PATCH /api/orders/:id/status
// @access  Private (seller, buyer for cancel pending, or admin)
const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status, note = '' } = req.body;
  const order = await Order.findById(req.params.id);

  if (!order) {
    return res.status(404).json({ success: false, message: 'Order not found.' });
  }

  const isSeller = order.seller.toString() === req.user._id.toString();
  const isBuyer = order.buyer.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'admin';

  if (!isSeller && !isBuyer && !isAdmin) {
    return res.status(403).json({ success: false, message: 'Not authorized to update this order.' });
  }

  // Buyers can only cancel Pending orders
  if (isBuyer && !isSeller && !isAdmin) {
    if (status !== 'Cancelled' || order.status !== 'Pending') {
      return res.status(403).json({
        success: false,
        message: 'Buyers can only cancel orders while they are still Pending.',
      });
    }
  } else if (!isAdmin) {
    const allowed = ALLOWED_SELLER_TRANSITIONS[order.status] || [];
    if (!allowed.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot change order status from ${order.status} to ${status}.`,
      });
    }
  }

  const previousStatus = order.status;
  order.status = status;
  if (note && isSeller) order.sellerNotes = note;
  if (status === 'Delivered') order.paymentStatus = 'paid';

  order.statusHistory.push({
    status,
    note: note || `Order marked as ${status}`,
    updatedBy: req.user._id,
    updatedAt: new Date(),
  });

  // Restore inventory if cancelled from a non-cancelled state
  if (status === 'Cancelled' && previousStatus !== 'Cancelled') {
    for (const item of order.items) {
      const product = await Product.findById(item.product);
      if (product) {
        product.quantity += item.quantity;
        if (product.quantity > 0) product.isAvailable = true;
        await product.save();
      }
    }
    if (order.paymentStatus === 'paid') order.paymentStatus = 'refunded';
  }

  await order.save();

  // Notify counterpart
  const recipientId = isBuyer && !isSeller ? order.seller : order.buyer;
  await createNotification({
    recipient: recipientId,
    title: `Order ${order.orderNumber} ${status}`,
    message: note
      ? `Status updated to ${status}: ${note}`
      : `Your order ${order.orderNumber} status has been updated to ${status}.`,
    type: 'order',
    link: `/orders/${order._id}`,
  });

  res.json({
    success: true,
    message: `Order status updated to ${status}.`,
    order,
  });
});

module.exports = {
  createOrder,
  getMyOrders,
  getIncomingOrders,
  getOrderById,
  updateOrderStatus,
};
