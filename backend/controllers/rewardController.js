const Reward = require('../models/Reward');
const crypto = require('crypto');

// Helper to generate a random reward code
const generateCode = (prefix) => {
  return `${prefix}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
};

// Define possible treasure rewards
const TREASURE_REWARDS = [
  { title: '5% Off Your Next Order', type: 'coupon', value: 5 },
  { title: '10% Off Your Next Order', type: 'coupon', value: 10 },
  { title: '₹100 Cashback', type: 'cashback', value: 100 },
  { title: 'Free Premium Shipping', type: 'free_shipping', value: 0 },
  { title: 'Exclusive Festival Bonus', type: 'festival', value: 0 },
  { title: 'Mystery Gift Box', type: 'mystery', value: 0 }
];

// Define possible spin rewards
const SPIN_REWARDS = [
  { title: '₹500 Cashback', type: 'cashback', value: 500, probability: 0.05 },
  { title: '15% Off Cart', type: 'coupon', value: 15, probability: 0.1 },
  { title: 'Free Express Shipping', type: 'free_shipping', value: 0, probability: 0.2 },
  { title: '10% Off Cart', type: 'coupon', value: 10, probability: 0.3 },
  { title: '5% Off Cart', type: 'coupon', value: 5, probability: 0.35 }
];

// @desc    Check if user is eligible for a treasure today
// @route   GET /api/rewards/treasure-status
// @access  Private (Customer)
const getTreasureStatus = async (req, res, next) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const count = await Reward.countDocuments({
      user: req.user._id,
      source: 'treasure_hunt',
      createdAt: { $gte: today }
    });

    // Max 2 treasures per day
    res.json({
      eligible: count < 2,
      foundToday: count,
      limit: 2
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Claim a discovered treasure box
// @route   POST /api/rewards/claim-treasure
// @access  Private (Customer)
const claimTreasure = async (req, res, next) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const count = await Reward.countDocuments({
      user: req.user._id,
      source: 'treasure_hunt',
      createdAt: { $gte: today }
    });

    if (count >= 2) {
      res.status(400);
      throw new Error('Daily treasure limit reached. Check back tomorrow!');
    }

    // Pick random reward
    const randomReward = TREASURE_REWARDS[Math.floor(Math.random() * TREASURE_REWARDS.length)];
    
    // Expiry: 7 days from now
    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + 7);

    const reward = await Reward.create({
      user: req.user._id,
      title: randomReward.title,
      type: randomReward.type,
      value: randomReward.value,
      source: 'treasure_hunt',
      code: generateCode('TRX'),
      expiryDate
    });

    res.status(201).json(reward);
  } catch (error) {
    next(error);
  }
};

// @desc    Spin the lucky cart wheel
// @route   POST /api/rewards/spin-cart
// @access  Private (Customer)
const spinCart = async (req, res, next) => {
  try {
    // Only 1 cart spin allowed per 24 hours to prevent abuse
    const today = new Date();
    today.setHours(today.getHours() - 24);

    const recentSpin = await Reward.findOne({
      user: req.user._id,
      source: 'lucky_spin',
      createdAt: { $gte: today }
    });

    if (recentSpin) {
      res.status(400);
      throw new Error('You have already used your Lucky Spin today. Try again later!');
    }

    // Weighted random selection
    const rand = Math.random();
    let cumulative = 0;
    let selectedReward = SPIN_REWARDS[SPIN_REWARDS.length - 1]; // Fallback

    for (const rw of SPIN_REWARDS) {
      cumulative += rw.probability;
      if (rand <= cumulative) {
        selectedReward = rw;
        break;
      }
    }

    // Expiry: 24 hours (cart urgerncy)
    const expiryDate = new Date();
    expiryDate.setHours(expiryDate.getHours() + 24);

    const reward = await Reward.create({
      user: req.user._id,
      title: selectedReward.title,
      type: selectedReward.type,
      value: selectedReward.value,
      source: 'lucky_spin',
      code: generateCode('SPN'),
      expiryDate
    });

    res.status(201).json(reward);
  } catch (error) {
    next(error);
  }
};

// @desc    Get user's rewards
// @route   GET /api/rewards/my-rewards
// @access  Private (Customer)
const getMyRewards = async (req, res, next) => {
  try {
    const rewards = await Reward.find({ user: req.user._id }).sort({ createdAt: -1 });
    
    const now = new Date();
    
    const active = rewards.filter(r => !r.isRedeemed && new Date(r.expiryDate) > now);
    const redeemed = rewards.filter(r => r.isRedeemed);
    const expired = rewards.filter(r => !r.isRedeemed && new Date(r.expiryDate) <= now);

    res.json({
      active,
      redeemed,
      expired
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getTreasureStatus,
  claimTreasure,
  spinCart,
  getMyRewards
};
