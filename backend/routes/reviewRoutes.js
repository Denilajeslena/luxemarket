const express = require('express');
const router = express.Router();
const {
  createReview,
  getProductReviews,
  updateReview,
  deleteReview
} = require('../controllers/reviewController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.route('/')
  .post(protect, authorize('customer'), createReview);

router.route('/product/:productId')
  .get(getProductReviews);

router.route('/:id')
  .put(protect, authorize('customer'), updateReview)
  .delete(protect, authorize('customer'), deleteReview);

module.exports = router;
