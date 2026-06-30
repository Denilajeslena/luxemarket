const mongoose = require('mongoose');

const vendorApplicationSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  businessName: { type: String, required: true },
  ownerName: { type: String, required: true },
  businessEmail: { type: String, required: true },
  phoneNumber: { type: String, required: true },
  businessAddress: { type: String, required: true },
  productCategory: { type: String, required: true },
  businessDescription: { type: String, required: true },
  gstNumber: { type: String },
  identityProof: { type: String },
  storeLogo: { type: String },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  },
  rejectionRemarks: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('VendorApplication', vendorApplicationSchema);
