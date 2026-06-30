const Product = require('../models/Product');
const Order = require('../models/Order');
const Review = require('../models/Review');
const User = require('../models/User');
const VendorApplication = require('../models/VendorApplication');
const VendorProfile = require('../models/VendorProfile');
const getVendorReputation = require('../utils/vendorReputation');

// Helper to check if vendor is approved
const checkVendorApproved = (req, res) => {
  if (req.user.role !== 'admin' && req.user.vendorStatus !== 'approved') {
    res.status(403);
    throw new Error('Your vendor account is pending approval or has been suspended/rejected');
  }
};

// @desc    Submit a Vendor Application
// @route   POST /api/vendor/apply
// @access  Private
const applyForVendor = async (req, res, next) => {
  try {
    const {
      businessName,
      ownerName,
      businessEmail,
      phoneNumber,
      businessAddress,
      productCategory,
      businessDescription,
      gstNumber,
      identityProof,
      storeLogo
    } = req.body;

    if (!businessName || !ownerName || !businessEmail || !phoneNumber || !businessAddress || !productCategory || !businessDescription) {
      res.status(400);
      throw new Error('Please fill in all required fields');
    }

    // Check if application already exists for this user
    let application = await VendorApplication.findOne({ userId: req.user._id });

    if (application) {
      // If it exists, update it and set status back to pending
      application.businessName = businessName;
      application.ownerName = ownerName;
      application.businessEmail = businessEmail;
      application.phoneNumber = phoneNumber;
      application.businessAddress = businessAddress;
      application.productCategory = productCategory;
      application.businessDescription = businessDescription;
      application.gstNumber = gstNumber || application.gstNumber;
      application.identityProof = identityProof || application.identityProof;
      application.storeLogo = storeLogo || application.storeLogo;
      application.status = 'pending';
      application.rejectionRemarks = undefined;
      await application.save();
    } else {
      application = await VendorApplication.create({
        userId: req.user._id,
        businessName,
        ownerName,
        businessEmail,
        phoneNumber,
        businessAddress,
        productCategory,
        businessDescription,
        gstNumber,
        identityProof,
        storeLogo,
        status: 'pending'
      });
    }

    // Update user's role to vendor and status to pending
    const user = await User.findById(req.user._id);
    if (user) {
      user.role = 'vendor';
      user.vendorStatus = 'pending';
      await user.save();
    }

    res.status(201).json({
      message: 'Your application has been submitted successfully. Please wait for approval from the Marketplace Administrator.',
      application
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user's own vendor application
// @route   GET /api/vendor/my-application
// @access  Private
const getMyApplication = async (req, res, next) => {
  try {
    const application = await VendorApplication.findOne({ userId: req.user._id });
    if (!application) {
      return res.json(null);
    }
    res.json(application);
  } catch (error) {
    next(error);
  }
};

// @desc    Get overall vendor dashboard statistics
// @route   GET /api/vendor/stats
// @access  Private/Vendor
const getDashboardStats = async (req, res, next) => {
  try {
    checkVendorApproved(req, res);
    const vendorId = req.user._id;

    // 1. Total Products & Low Stock Alert Products
    const products = await Product.find({ vendor: vendorId });
    const totalProducts = products.length;
    const lowStockProducts = products.filter(p => p.stock < 5);

    // 2. Orders & Revenue
    const orders = await Order.find({ 'orderItems.vendor': vendorId });
    let totalOrders = orders.length;
    let totalRevenue = 0;

    orders.forEach(order => {
      order.orderItems.forEach(item => {
        if (item.vendor.toString() === vendorId.toString()) {
          totalRevenue += (item.price * item.qty);
        }
      });
    });

    // 3. Average Rating & Reviews
    let totalReviews = 0;
    let sumRatings = 0;
    
    for (const product of products) {
      const reviews = await Review.find({ product: product._id });
      totalReviews += reviews.length;
      sumRatings += reviews.reduce((acc, rev) => acc + rev.rating, 0);
    }
    
    const averageRating = totalReviews > 0 ? (sumRatings / totalReviews).toFixed(1) : 0;

    // 4. Best Selling Products (Excluding Cancelled Orders)
    const productSales = {};
    const validOrders = await Order.find({ 
      'orderItems.vendor': vendorId,
      orderStatus: { $ne: 'Cancelled' }
    });

    validOrders.forEach(order => {
      order.orderItems.forEach(item => {
        if (item.vendor.toString() === vendorId.toString()) {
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
        }
      });
    });

    // Sort by qty sold descending and take top 5
    const bestSellingProducts = Object.values(productSales)
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 5);

    // Add image details from cached vendor products
    const productImages = {};
    products.forEach(p => {
      productImages[p._id.toString()] = p.images?.[0] || '';
    });
    bestSellingProducts.forEach(item => {
      item.image = productImages[item._id] || '';
    });

    // 5. Total Customers
    // Get unique customers who ordered from this vendor
    const customerIds = [...new Set(orders.map(o => o.customer.toString()))];
    const totalCustomers = customerIds.length;

    // 6. Recent Orders
    // Get last 5 orders containing items from this vendor
    const recentOrders = orders
      .sort((a, b) => b.createdAt - a.createdAt)
      .slice(0, 5)
      .map(order => {
        let vendorItemsQty = 0;
        let vendorItemsPrice = 0;
        order.orderItems.forEach(item => {
          if (item.vendor.toString() === vendorId.toString()) {
            vendorItemsQty += item.qty;
            vendorItemsPrice += item.price * item.qty;
          }
        });
        return {
          _id: order._id,
          createdAt: order.createdAt,
          totalPrice: vendorItemsPrice,
          qty: vendorItemsQty,
          orderStatus: order.orderStatus,
          customerName: order.shippingAddress?.fullName || 'Customer'
        };
      });

    // 7. Calculate Reputation
    const reputation = await getVendorReputation(vendorId);

    res.json({
      reputation,
      totalProducts,
      totalOrders,
      totalRevenue: Number(totalRevenue.toFixed(2)),
      totalReviews,
      totalCustomers,
      averageRating: Number(averageRating),
      bestSellingProducts,
      lowStockProducts,
      recentOrders
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get monthly sales analytics
// @route   GET /api/vendor/analytics/sales
// @access  Private/Vendor
const getSalesAnalytics = async (req, res, next) => {
  try {
    checkVendorApproved(req, res);
    const vendorId = req.user._id;
    
    // Aggregate past 6 months of sales data
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
    sixMonthsAgo.setDate(1);

    const orders = await Order.find({
      'orderItems.vendor': vendorId,
      createdAt: { $gte: sixMonthsAgo }
    });

    const monthlyData = {};
    
    // Initialize last 6 months to 0
    for(let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const monthName = d.toLocaleString('default', { month: 'short' });
      monthlyData[monthName] = { revenue: 0, orders: 0 };
    }

    orders.forEach(order => {
      const monthName = new Date(order.createdAt).toLocaleString('default', { month: 'short' });
      if(monthlyData[monthName]) {
        monthlyData[monthName].orders += 1;
        
        let orderVendorRevenue = 0;
        order.orderItems.forEach(item => {
          if (item.vendor.toString() === vendorId.toString()) {
            orderVendorRevenue += (item.price * item.qty);
          }
        });
        monthlyData[monthName].revenue += orderVendorRevenue;
      }
    });

    const formattedData = Object.keys(monthlyData).map(key => ({
      name: key,
      ...monthlyData[key]
    }));

    res.json(formattedData);
  } catch (error) {
    next(error);
  }
};

// @desc    Get inventory status
// @route   GET /api/vendor/inventory
// @access  Private/Vendor
const getInventoryAlerts = async (req, res, next) => {
  try {
    checkVendorApproved(req, res);
    // Low stock < 5
    const lowStockProducts = await Product.find({ 
      vendor: req.user._id,
      stock: { $lt: 5 } 
    }).sort({ stock: 1 });

    const allProducts = await Product.find({ vendor: req.user._id })
      .select('name stock price averageRating numOfReviews')
      .sort({ stock: 1 });

    res.json({
      lowStockCount: lowStockProducts.length,
      lowStockProducts,
      allProducts
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get public vendor profile by user ID
// @route   GET /api/vendor/profile/:id
// @access  Public
const getVendorProfile = async (req, res, next) => {
  try {
    const vendorId = req.params.id;
    
    // Make sure vendor exists and is approved
    const user = await User.findById(vendorId).select('-password');
    if (!user || user.role !== 'vendor' || user.vendorStatus !== 'approved') {
      res.status(404);
      throw new Error('Vendor not found or not approved');
    }

    let profile = await VendorProfile.findOne({ vendor: vendorId });
    const application = await VendorApplication.findOne({ userId: vendorId });

    // If no profile exists yet, create one using application data
    if (!profile) {
      profile = await VendorProfile.create({
        vendor: vendorId,
        businessName: application ? application.businessName : user.name,
        storeLogo: application ? application.storeLogo : '',
        aboutUs: application ? application.businessDescription : '',
        businessSince: application ? new Date(application.createdAt).getFullYear().toString() : new Date(user.createdAt).getFullYear().toString(),
      });
    }

    // Combine with stats
    const products = await Product.find({ vendor: vendorId });
    const reputation = await getVendorReputation(vendorId);
    
    let totalReviews = 0;
    let sumRatings = 0;
    for (const p of products) {
      const reviews = await Review.find({ product: p._id });
      totalReviews += reviews.length;
      sumRatings += reviews.reduce((acc, rev) => acc + rev.rating, 0);
    }
    const averageRating = totalReviews > 0 ? (sumRatings / totalReviews).toFixed(1) : 0;
    
    const orders = await Order.find({ 'orderItems.vendor': vendorId });

    res.json({
      profile,
      stats: {
        totalProducts: products.length,
        totalOrders: orders.length,
        averageRating: Number(averageRating),
        reputation
      },
      products // return first 20 products for display
    });

  } catch (error) {
    next(error);
  }
};

// @desc    Update vendor profile
// @route   PUT /api/vendor/profile
// @access  Private/Vendor
const updateVendorProfile = async (req, res, next) => {
  try {
    checkVendorApproved(req, res);
    const vendorId = req.user._id;

    let profile = await VendorProfile.findOne({ vendor: vendorId });
    
    if (!profile) {
      // Fallback if somehow they update before anyone viewed it
      const application = await VendorApplication.findOne({ userId: vendorId });
      profile = await VendorProfile.create({
        vendor: vendorId,
        businessName: application ? application.businessName : req.user.name,
        storeLogo: application ? application.storeLogo : '',
        aboutUs: application ? application.businessDescription : ''
      });
    }

    // Update fields
    const fields = ['storeLogo', 'coverImage', 'businessName', 'aboutUs', 'ourStory', 'businessJourney', 'businessSince', 'achievements', 'gallery', 'workshopPhotos', 'socialLinks', 'contactInformation'];
    
    fields.forEach(field => {
      if (req.body[field] !== undefined) {
        profile[field] = req.body[field];
      }
    });

    await profile.save();
    res.json(profile);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  applyForVendor,
  getMyApplication,
  getDashboardStats,
  getSalesAnalytics,
  getInventoryAlerts,
  getVendorProfile,
  updateVendorProfile
};
