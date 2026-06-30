const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const {
  getTreasureStatus,
  claimTreasure,
  spinCart,
  getMyRewards
} = require('../controllers/rewardController');

router.use(protect); // All reward routes require authentication

router.get('/treasure-status', getTreasureStatus);
router.post('/claim-treasure', claimTreasure);
router.post('/spin-cart', spinCart);
router.get('/my-rewards', getMyRewards);

module.exports = router;
