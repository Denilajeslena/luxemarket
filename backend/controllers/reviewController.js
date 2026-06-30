const Review = require('../models/Review');
const Product = require('../models/Product');
const Order = require('../models/Order');

// Helper function to calculate and update average rating
const updateProductRating = async (productId) => {
  const reviews = await Review.find({ product: productId });
  const numOfReviews = reviews.length;
  
  let averageRating = 0;
  if (numOfReviews > 0) {
    averageRating = reviews.reduce((acc, item) => item.rating + acc, 0) / numOfReviews;
  }
  
  await Product.findByIdAndUpdate(productId, {
    averageRating: Number(averageRating.toFixed(1)),
    numOfReviews
  });
};

// @desc    Create new review
// @route   POST /api/reviews
// @access  Private/Customer
const createReview = async (req, res, next) => {
  try {
    const { productId, rating, comment } = req.body;

    const product = await Product.findById(productId);
    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }

    // Check if user has already reviewed
    const alreadyReviewed = await Review.findOne({
      product: productId,
      user: req.user._id
    });

    if (alreadyReviewed) {
      res.status(400);
      throw new Error('You have already reviewed this product');
    }

    // Check if user has PURCHASED the product
    const hasPurchased = await Order.findOne({
      customer: req.user._id,
      'orderItems.product': productId,
      orderStatus: 'Delivered'
    });

    if (!hasPurchased) {
      res.status(400);
      throw new Error('You can only review products that have been delivered to you');
    }

    const review = await Review.create({
      product: productId,
      user: req.user._id,
      rating: Number(rating),
      comment
    });

    await updateProductRating(productId);

    res.status(201).json(review);
  } catch (error) {
    next(error);
  }
};

// @desc    Get product reviews
// @route   GET /api/reviews/product/:productId
// @access  Public
const getProductReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({ product: req.params.productId })
      .populate('user', 'name')
      .sort({ createdAt: -1 });
    res.json(reviews);
  } catch (error) {
    next(error);
  }
};

// @desc    Update a review
// @route   PUT /api/reviews/:id
// @access  Private/Customer
const updateReview = async (req, res, next) => {
  try {
    const { rating, comment } = req.body;
    const review = await Review.findById(req.params.id);

    if (!review) {
      res.status(404);
      throw new Error('Review not found');
    }

    if (review.user.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error('Not authorized to update this review');
    }

    review.rating = Number(rating);
    review.comment = comment;
    await review.save();

    await updateProductRating(review.product);

    res.json(review);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a review
// @route   DELETE /api/reviews/:id
// @access  Private/Customer
const deleteReview = async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id);

    if (!review) {
      res.status(404);
      throw new Error('Review not found');
    }

    if (review.user.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error('Not authorized to delete this review');
    }

    const productId = review.product;
    await review.deleteOne();
    
    await updateProductRating(productId);

    res.json({ message: 'Review removed' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createReview,
  getProductReviews,
  updateReview,
  deleteReview
};
