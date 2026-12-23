const mongoose = require('mongoose');

const LEASE_STATUSES = ['Pending', 'Accepted', 'Rejected', 'Cancelled'];

const leaseRequestSchema = new mongoose.Schema(
  {
    land: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'LandListing',
      required: true,
    },
    farmer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    durationValue: {
      type: Number,
      required: [true, 'Lease duration is required'],
      min: [1, 'Duration must be at least 1'],
    },
    durationUnit: {
      type: String,
      enum: ['month', 'season', 'year'],
      default: 'year',
    },
    startDate: {
      type: Date,
      required: [true, 'Preferred start date is required'],
    },
    proposedPrice: {
      type: Number,
      min: [0, 'Proposed price cannot be negative'],
      required: true,
    },
    intendedUse: {
      type: String,
      trim: true,
      required: [true, 'Intended crop/use is required'],
      maxlength: [200, 'Intended use cannot exceed 200 characters'],
    },
    message: {
      type: String,
      trim: true,
      maxlength: [1000, 'Message cannot exceed 1000 characters'],
      default: '',
    },
    status: {
      type: String,
      enum: LEASE_STATUSES,
      default: 'Pending',
    },
    ownerResponse: {
      type: String,
      trim: true,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

leaseRequestSchema.index({ farmer: 1, createdAt: -1 });
leaseRequestSchema.index({ owner: 1, createdAt: -1 });
leaseRequestSchema.index({ land: 1, status: 1 });

module.exports = mongoose.model('LeaseRequest', leaseRequestSchema);
module.exports.LEASE_STATUSES = LEASE_STATUSES;
