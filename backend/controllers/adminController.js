const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');
const Review = require('../models/Review');
const VendorApplication = require('../models/VendorApplication');
const getVendorReputation = require('../utils/vendorReputation');

// In-memory state for the temporary override
let festivalOverride = null;


// @desc    Get Overall Marketplace Statistics
// @route   GET /api/admin/stats
// @access  Private/Admin
const getMarketplaceStats = async (req, res, next) => {
  try {
    const totalUsers = await User.countDocuments({});
    const totalCustomers = await User.countDocuments({ role: 'customer' });
    const totalVendors = await User.countDocuments({ role: 'vendor' });
    const totalProducts = await Product.countDocuments({});
    const totalOrders = await Order.countDocuments({});
    const totalReviews = await Review.countDocuments({});

    // 6-Month Sales & Orders accumulated data
    const orders = await Order.find({ orderStatus: { $ne: 'Cancelled' } });
    const totalRevenue = orders.reduce((acc, o) => acc + o.totalPrice, 0);

    // Calculate Top Selling Products
    const productSales = {};
    orders.forEach(order => {
      order.orderItems.forEach(item => {
        const prodId = item.product.toString();
        if (!productSales[prodId]) {
          productSales[prodId] = {
            _id: prodId,
            name: item.name,
            qty: 0,
            revenue: 0,
            price: item.price
          };
        }
        productSales[prodId].qty += item.qty;
        productSales[prodId].revenue += item.price * item.qty;
      });
    });

    const topSellingProducts = Object.values(productSales)
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 5);

    // Calculate Top Vendors by Revenue
    const vendorSales = {};
    orders.forEach(order => {
      order.orderItems.forEach(item => {
        const vendId = item.vendor.toString();
        if (!vendorSales[vendId]) {
          vendorSales[vendId] = {
            _id: vendId,
            revenue: 0,
            qty: 0
          };
        }
        vendorSales[vendId].revenue += item.price * item.qty;
        vendorSales[vendId].qty += item.qty;
      });
    });

    const topVendorsList = Object.values(vendorSales);
    for (const item of topVendorsList) {
      const vend = await User.findById(item._id).select('name email');
      if (vend) {
        item.name = vend.name;
        item.email = vend.email;
      } else {
        item.name = 'Unknown Vendor';
        item.email = '';
      }
    }

    const topVendors = topVendorsList
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);

    res.json({
      totalUsers,
      totalCustomers,
      totalVendors,
      totalProducts,
      totalOrders,
      totalReviews,
      totalRevenue: Number(totalRevenue.toFixed(2)),
      topSellingProducts,
      topVendors
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get All Users (Filtered/Searchable)
// @route   GET /api/admin/users
// @access  Private/Admin
const getAllUsers = async (req, res, next) => {
  try {
    const keyword = req.query.search
      ? {
          $or: [
            { name: { $regex: req.query.search, $options: 'i' } },
            { email: { $regex: req.query.search, $options: 'i' } },
          ],
        }
      : {};

    const roleFilter = req.query.role ? { role: req.query.role } : {};

    const users = await User.find({ ...keyword, ...roleFilter }).sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    next(error);
  }
};

// @desc    Suspend or Reactivate a User
// @route   PUT /api/admin/users/:id/suspend
// @access  Private/Admin
const updateUserSuspension = async (req, res, next) => {
  try {
    const { suspend } = req.body;
    const user = await User.findById(req.params.id);

    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }

    if (user.role === 'admin') {
      res.status(400);
      throw new Error('Administrators cannot be suspended');
    }

    user.isSuspended = Boolean(suspend);
    await user.save();

    res.json({ message: `User account has been ${user.isSuspended ? 'suspended' : 'reactivated'}` });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a User Account
// @route   DELETE /api/admin/users/:id
// @access  Private/Admin
const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }

    if (user.role === 'admin') {
      res.status(400);
      throw new Error('Administrators cannot be deleted');
    }

    await user.deleteOne();
    res.json({ message: 'User account deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// @desc    Approve/Reject Vendor registrations
// @route   PUT /api/admin/vendors/:id/status
// @access  Private/Admin
const updateVendorStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['pending', 'approved', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Invalid vendor status' });
    }

    const vendor = await User.findById(req.params.id);
    if (!vendor || vendor.role !== 'vendor') {
      return res.status(404).json({ message: 'Vendor not found' });
    }

    vendor.vendorStatus = status;
    await vendor.save();

    return res.status(200).json({ message: `Vendor registration has been ${status}` });
  } catch (error) {
    console.error('Error in updateVendorStatus:', error);
    return res.status(500).json({ message: error.message || 'Server error' });
  }
};

// @desc    Get All Products (Searchable/Reported view)
// @route   GET /api/admin/products
// @access  Private/Admin
const getAllProducts = async (req, res, next) => {
  try {
    const keyword = req.query.search
      ? { name: { $regex: req.query.search, $options: 'i' } }
      : {};

    const products = await Product.find({ ...keyword })
      .populate('vendor', 'name email')
      .populate('reports.user', 'name email')
      .sort({ createdAt: -1 });

    res.json(products);
  } catch (error) {
    next(error);
  }
};

// @desc    Remove an inappropriate product
// @route   DELETE /api/admin/products/:id
// @access  Private/Admin
const removeProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }

    await product.deleteOne();
    res.json({ message: 'Product removed by administration' });
  } catch (error) {
    next(error);
  }
};

// @desc    Get All Orders (Filtered by Status)
// @route   GET /api/admin/orders
// @access  Private/Admin
const getAllOrders = async (req, res, next) => {
  try {
    const filter = req.query.status ? { orderStatus: req.query.status } : {};
    const orders = await Order.find({ ...filter })
      .populate('customer', 'name email')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    next(error);
  }
};

// @desc    Get All Reviews for moderation
// @route   GET /api/admin/reviews
// @access  Private/Admin
const getAllReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({})
      .populate('user', 'name email')
      .populate('product', 'name')
      .sort({ createdAt: -1 });
    res.json(reviews);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete Review
// @route   DELETE /api/admin/reviews/:id
// @access  Private/Admin
const deleteReview = async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id);

    if (!review) {
      res.status(404);
      throw new Error('Review not found');
    }

    await review.deleteOne();
    res.json({ message: 'Review removed by administration' });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all vendor applications
// @route   GET /api/admin/applications
// @access  Private/Admin
const getVendorApplications = async (req, res, next) => {
  try {
    const { status } = req.query;
    const filter = {};
    if (status) {
      filter.status = status;
    }
    const applications = await VendorApplication.find(filter)
      .populate('userId', 'name email role isSuspended createdAt')
      .sort({ createdAt: -1 });
    res.json(applications);
  } catch (error) {
    next(error);
  }
};

// @desc    Approve/Reject Vendor applications
// @route   PUT /api/admin/applications/:id/status
// @access  Private/Admin
const reviewVendorApplication = async (req, res, next) => {
  try {
    const { status, remarks } = req.body;
    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status. Must be approved or rejected.' });
    }

    const application = await VendorApplication.findById(req.params.id);
    if (!application) {
      return res.status(404).json({ message: 'Vendor application not found' });
    }

    application.status = status;
    if (remarks !== undefined) {
      application.rejectionRemarks = remarks;
    }
    await application.save();

    // Update user's role/vendorStatus
    const user = await User.findById(application.userId);
    if (user) {
      user.role = 'vendor';
      user.vendorStatus = status;
      await user.save();
    }

    return res.status(200).json({ message: `Application has been ${status}`, application });
  } catch (error) {
    console.error('Error in reviewVendorApplication:', error);
    return res.status(500).json({ message: error.message || 'Server error' });
  }
};

// @desc    Get all vendors with performance details
// @route   GET /api/admin/vendors/performance
// @access  Private/Admin
const getVendorPerformance = async (req, res, next) => {
  try {
    const vendors = await User.find({ role: 'vendor' }).select('-password');
    const performanceData = [];

    for (const vendor of vendors) {
      // Find their vendor application if exists
      const application = await VendorApplication.findOne({ userId: vendor._id });

      // Products count
      const totalProducts = await Product.countDocuments({ vendor: vendor._id });

      // Calculate total orders and revenue
      const orders = await Order.find({ 'orderItems.vendor': vendor._id });
      const totalOrders = orders.length;

      let totalRevenue = 0;
      orders.forEach(order => {
        order.orderItems.forEach(item => {
          if (item.vendor.toString() === vendor._id.toString()) {
            totalRevenue += (item.price * item.qty);
          }
        });
      });

      // Average rating
      const products = await Product.find({ vendor: vendor._id });
      let totalReviews = 0;
      let sumRatings = 0;
      
      for (const product of products) {
        const reviews = await Review.find({ product: product._id });
        totalReviews += reviews.length;
        sumRatings += reviews.reduce((acc, rev) => acc + rev.rating, 0);
      }
      
      const averageRating = totalReviews > 0 ? Number((sumRatings / totalReviews).toFixed(1)) : 0;

      performanceData.push({
        _id: vendor._id,
        businessName: application ? application.businessName : 'N/A',
        ownerName: application ? application.ownerName : vendor.name,
        email: vendor.email,
        approvalStatus: vendor.vendorStatus,
        totalProducts,
        totalOrders,
        totalRevenue: Number(totalRevenue.toFixed(2)),
        averageRating,
        joinDate: vendor.createdAt,
        isSuspended: vendor.isSuspended,
        applicationId: application ? application._id : null,
        reputation: await getVendorReputation(vendor._id)
      });
    }

    res.json(performanceData);
  } catch (error) {
    next(error);
  }
};

// @desc    Get festival override
// @route   GET /api/settings/festival
// @access  Public
const getFestivalOverride = (req, res) => {
  res.json({ override: festivalOverride });
};

// @desc    Set festival override
// @route   PUT /api/admin/settings/festival
// @access  Private/Admin
const setFestivalOverride = (req, res) => {
  const { override } = req.body;
  // allow null or strings like 'christmas', 'diwali'
  festivalOverride = override === 'null' || !override ? null : override;
  res.json({ message: 'Festival mode updated', override: festivalOverride });
};

module.exports = {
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
  getFestivalOverride,
  setFestivalOverride,
};
