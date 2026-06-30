const mongoose = require('mongoose');

const rewardSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ['coupon', 'cashback', 'free_shipping', 'festival', 'lucky_draw', 'mystery', 'exclusive'],
    required: true
  },
  value: {
    type: Number,
    default: 0
  },
  source: {
    type: String,
    enum: ['treasure_hunt', 'lucky_spin', 'promotional'],
    required: true
  },
  isRedeemed: {
    type: Boolean,
    default: false
  },
  code: {
    type: String,
    required: true,
    unique: true
  },
  expiryDate: {
    type: Date,
    required: true
  }
}, { timestamps: true });

module.exports = mongoose.model('Reward', rewardSchema);
