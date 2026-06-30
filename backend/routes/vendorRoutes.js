const express = require('express');
const router = express.Router();
const {
  getDashboardStats,
  getSalesAnalytics,
  getInventoryAlerts,
  applyForVendor,
  getMyApplication,
  getVendorProfile,
  updateVendorProfile
} = require('../controllers/vendorController');
const { protect, authorize } = require('../middleware/authMiddleware');

// Public routes
router.get('/profile/:id', getVendorProfile);

// Private routes
router.use(protect);

router.post('/apply', applyForVendor);
router.get('/my-application', getMyApplication);

router.get('/stats', getDashboardStats);
router.get('/analytics/sales', getSalesAnalytics);
router.get('/inventory', getInventoryAlerts);
router.put('/profile', updateVendorProfile);

module.exports = router;
