const mongoose = require('mongoose');

const PRODUCT_CATEGORIES = [
  'Vegetables',
  'Fruits',
  'Grains & Pulses',
  'Dairy & Others',
  'Spices',
  'Grains',
  'Pulses',
  'Dairy & Goshala',
  'Seeds & Fertilizers',
  'Organic Produce',
  'Fodder',
  'Other',
];

const PRODUCT_UNITS = ['kg', 'quintal', 'ton', 'litre', 'liter', 'dozen', 'bundle', 'piece', 'bag'];

const productSchema = new mongoose.Schema(
  {
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      maxlength: [120, 'Product name cannot exceed 120 characters'],
    },
    description: {
      type: String,
      required: [true, 'Product description is required'],
      trim: true,
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    category: {
      type: String,
      enum: PRODUCT_CATEGORIES,
      required: [true, 'Product category is required'],
    },
    price: {
      type: Number,
      required: [true, 'Price per unit is required'],
      min: [0, 'Price cannot be negative'],
    },
    unit: {
      type: String,
      enum: PRODUCT_UNITS,
      default: 'kg',
    },
    quantity: {
      type: Number,
      required: [true, 'Available quantity is required'],
      min: [0, 'Quantity cannot be negative'],
      default: 0,
    },
    lowStockThreshold: {
      type: Number,
      default: 10,
      min: 0,
    },
    location: {
      village: { type: String, trim: true, default: '' },
      district: { type: String, trim: true, default: '' },
      state: { type: String, trim: true, default: '' },
    },
    images: {
      type: [String],
      default: [],
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
    approvalStatus: {
      type: String,
      enum: ['approved', 'pending', 'rejected'],
      default: 'approved',
    },
    isApproved: {
      type: Boolean,
      default: true,
    },
    specialOffer: {
      isActive: { type: Boolean, default: false },
      type: { type: String, enum: ['daily', 'weekly'], default: 'daily' },
      discountPercent: { type: Number, min: 0, max: 90, default: 0 },
      label: { type: String, trim: true, default: '' },
      validUntil: { type: Date, default: null },
    },
    tags: {
      type: [String],
      default: [],
    },
    farmerName: {
      type: String,
      trim: true,
      default: '',
    },
    rating: {
      type: Number,
      min: 0,
      max: 5,
      default: 4.5,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

productSchema.virtual('discountedPrice').get(function getDiscountedPrice() {
  if (
    this.specialOffer?.isActive &&
    this.specialOffer.discountPercent > 0 &&
    (!this.specialOffer.validUntil || new Date(this.specialOffer.validUntil) > new Date())
  ) {
    const discount = (this.price * this.specialOffer.discountPercent) / 100;
    return Math.round((this.price - discount) * 100) / 100;
  }
  return this.price;
});

productSchema.virtual('isLowStock').get(function getIsLowStock() {
  return this.quantity > 0 && this.quantity <= this.lowStockThreshold;
});

productSchema.index({
  name: 'text',
  description: 'text',
  category: 'text',
  'location.district': 'text',
  'location.state': 'text',
});
productSchema.index({ seller: 1, createdAt: -1 });
productSchema.index({ category: 1, price: 1 });

module.exports = mongoose.model('Product', productSchema);
module.exports.PRODUCT_CATEGORIES = PRODUCT_CATEGORIES;
module.exports.PRODUCT_UNITS = PRODUCT_UNITS;
