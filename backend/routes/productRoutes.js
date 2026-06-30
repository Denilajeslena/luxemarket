const express = require('express');
const router = express.Router();
const {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  reportProduct,
  getSurpriseProduct,
  incrementViews,
  incrementWishlist,
} = require('../controllers/productController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.route('/surprise').get(getSurpriseProduct);

router.route('/')
  .get(getProducts)
  .post(protect, authorize('vendor', 'admin'), createProduct);

router.route('/:id')
  .get(getProductById)
  .put(protect, authorize('vendor', 'admin'), updateProduct)
  .delete(protect, authorize('vendor', 'admin'), deleteProduct);

router.route('/:id/report')
  .post(protect, authorize('customer'), reportProduct);

router.route('/:id/view')
  .post(incrementViews);

router.route('/:id/wishlist')
  .post(protect, authorize('customer'), incrementWishlist);

module.exports = router;
