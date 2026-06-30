const express = require('express');
const router = express.Router();
const {
  getMarketplaceStats,
  getAllUsers,
  updateUserSuspension,
  deleteUser,
  updateVendorStatus,
  getAllProducts,
  removeProduct,
  getAllOrders,
  getAllReviews,
  deleteReview,
  getVendorApplications,
  reviewVendorApplication,
  getVendorPerformance,
  setFestivalOverride
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');

// Secure all admin endpoints
router.use(protect);
router.use(authorize('admin'));

router.get('/stats', getMarketplaceStats);
router.get('/users', getAllUsers);
router.put('/users/:id/suspend', updateUserSuspension);
router.delete('/users/:id', deleteUser);
router.put('/vendors/:id/status', updateVendorStatus);
router.get('/applications', getVendorApplications);
router.put('/applications/:id/status', reviewVendorApplication);
router.get('/vendors/performance', getVendorPerformance);
router.get('/products', getAllProducts);
router.delete('/products/:id', removeProduct);
router.get('/orders', getAllOrders);
router.get('/reviews', getAllReviews);
router.delete('/reviews/:id', deleteReview);
router.put('/settings/festival', setFestivalOverride);

module.exports = router;
