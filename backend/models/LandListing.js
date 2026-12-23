const mongoose = require('mongoose');

const LAND_TYPES = [
  'Agricultural Land',
  'Farm Land',
  'Coconut Farm',
  'Mango Orchard',
  'Banana Plantation',
  'Paddy Field',
  'Vegetable Farm',
  'Organic Farm',
  'Dairy Farm Land',
  'Poultry Farm Land',
  'Dry Land',
  'Wet Land / Irrigated Land',
  'Horticulture Land',
  'Plantation Land',
];

const SOIL_TYPES = [
  'Red Soil',
  'Black Soil',
  'Alluvial',
  'Black (Regur)',
  'Red',
  'Laterite',
  'Loamy',
  'Sandy',
  'Clay',
  'Mixed',
];

const WATER_SOURCES = [
  'Borewell',
  'Canal',
  'River',
  'Pond',
  'Canal Irrigation',
  'Well',
  'River / Lake',
  'Drip Irrigation',
  'Rainfed',
];

const landListingSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: [true, 'Land listing title is required'],
      trim: true,
      maxlength: [140, 'Title cannot exceed 140 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    location: {
      address: { type: String, trim: true, default: '' },
      village: { type: String, trim: true, default: '' },
      district: { type: String, required: [true, 'District is required'], trim: true },
      state: { type: String, required: [true, 'State is required'], trim: true },
    },
    acreage: {
      type: Number,
      required: [true, 'Land acreage is required'],
      min: [0.1, 'Acreage must be at least 0.1 acres'],
    },
    soilType: {
      type: String,
      enum: SOIL_TYPES,
      required: [true, 'Soil type is required'],
    },
    waterAvailability: {
      type: String,
      enum: WATER_SOURCES,
      required: [true, 'Water availability information is required'],
    },
    rentalPrice: {
      type: Number,
      required: [true, 'Rental price is required'],
      min: [0, 'Rental price cannot be negative'],
    },
    rentalPeriod: {
      type: String,
      enum: ['month', 'season', 'year', 'total'],
      default: 'year',
    },
    landType: {
      type: String,
      enum: LAND_TYPES,
      default: 'Agricultural Land',
    },
    pricePerAcre: {
      type: Number,
      min: 0,
      default: 0,
    },
    totalPrice: {
      type: Number,
      min: 0,
      default: 0,
    },
    roadAccess: {
      type: String,
      trim: true,
      default: 'Paved Road Access',
    },
    electricityAvailable: {
      type: Boolean,
      default: true,
    },
    suitableCrops: {
      type: [String],
      default: [],
    },
    ownerName: {
      type: String,
      trim: true,
      default: '',
    },
    ownerPhone: {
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
    images: {
      type: [String],
      default: [],
    },
    imageCredit: {
      author: { type: String, trim: true },
      sourceUrl: { type: String, trim: true },
      license: { type: String, trim: true },
      licenseUrl: { type: String, trim: true },
    },
    amenities: {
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
  },
  {
    timestamps: true,
  }
);

landListingSchema.index({
  title: 'text',
  description: 'text',
  'location.village': 'text',
  'location.district': 'text',
  'location.state': 'text',
});
landListingSchema.index({ owner: 1, createdAt: -1 });

module.exports = mongoose.model('LandListing', landListingSchema);
module.exports.LAND_TYPES = LAND_TYPES;
module.exports.SOIL_TYPES = SOIL_TYPES;
module.exports.WATER_SOURCES = WATER_SOURCES;
