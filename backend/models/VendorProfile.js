const mongoose = require('mongoose');

const vendorProfileSchema = new mongoose.Schema({
  vendor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  storeLogo: { type: String, default: '' },
  coverImage: { type: String, default: '' },
  businessName: { type: String, default: '' },
  aboutUs: { type: String, default: '' },
  ourStory: { type: String, default: '' },
  businessJourney: { type: String, default: '' },
  businessSince: { type: String, default: '' },
  achievements: [{ type: String }],
  gallery: [{ type: String }],
  workshopPhotos: [{ type: String }],
  socialLinks: {
    instagram: { type: String, default: '' },
    facebook: { type: String, default: '' },
    twitter: { type: String, default: '' },
    website: { type: String, default: '' }
  },
  contactInformation: {
    email: { type: String, default: '' },
    phone: { type: String, default: '' }
  }
}, { timestamps: true });

module.exports = mongoose.model('VendorProfile', vendorProfileSchema);
