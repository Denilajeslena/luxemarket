const express = require('express');
const router = express.Router();
const {
  createOrder,
  getMyOrders,
  getVendorOrders,
  getOrderById,
  updateOrderStatus,
  cancelOrder,
  getOrders
} = require('../controllers/orderController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.route('/')
  .post(protect, authorize('customer'), createOrder)
  .get(protect, authorize('admin'), getOrders);

router.route('/myorders').get(protect, authorize('customer'), getMyOrders);
router.route('/vendor').get(protect, authorize('vendor'), getVendorOrders);

router.route('/:id')
  .get(protect, getOrderById); // Authorization handled in controller

router.route('/:id/status')
  .put(protect, authorize('vendor', 'admin'), updateOrderStatus);

router.route('/:id/cancel')
  .put(protect, authorize('customer'), cancelOrder);

module.exports = router;
