const Product = require('../models/Product');
const Order = require('../models/Order');
const getVendorReputation = require('../utils/vendorReputation');

// @desc    Fetch all products with advanced filtering and pagination
// @route   GET /api/products
// @access  Public
const getProducts = async (req, res, next) => {
  try {
    const pageSize = Number(req.query.limit) || 12;
    const page = Number(req.query.page) || 1;

    // Build the query object
    const query = {};

    // 1. Vendor Filter (for Vendor Dashboard)
    if (req.query.vendor) {
      query.vendor = req.query.vendor;
    }

    // 2. Search Keyword
    if (req.query.search) {
      query.name = {
        $regex: req.query.search,
        $options: 'i',
      };
    }

    // 3. Category Filter
    if (req.query.category) {
      query.category = req.query.category;
    }

    // 4. Price Filter
    if (req.query.minPrice || req.query.maxPrice) {
      query.price = {};
      if (req.query.minPrice) query.price.$gte = Number(req.query.minPrice);
      if (req.query.maxPrice) query.price.$lte = Number(req.query.maxPrice);
    }

    // 5. Rating Filter
    if (req.query.rating) {
      query.averageRating = { $gte: Number(req.query.rating) };
    }

    // Sorting Logic
    let sortObj = {};
    switch (req.query.sort) {
      case 'price_asc':
        sortObj = { price: 1 };
        break;
      case 'price_desc':
        sortObj = { price: -1 };
        break;
      case 'rating':
        sortObj = { averageRating: -1 };
        break;
      case 'newest':
      default:
        sortObj = { createdAt: -1 };
        break;
    }

    const count = await Product.countDocuments(query);
    const products = await Product.find(query)
      .populate('vendor', 'name')
      .sort(sortObj)
      .limit(pageSize)
      .skip(pageSize * (page - 1));

    // Attach reputation to each product's vendor
    const vendorReputations = {};
    for (let product of products) {
      if (product.vendor) {
        const vendorIdStr = product.vendor._id.toString();
        if (!vendorReputations[vendorIdStr]) {
          vendorReputations[vendorIdStr] = await getVendorReputation(product.vendor._id);
        }
      }
    }

    const productsWithReputation = products.map(product => {
      const prodObj = product.toObject();
      if (prodObj.vendor) {
        prodObj.vendor.reputation = vendorReputations[prodObj.vendor._id.toString()];
      }
      return prodObj;
    });

    res.json({
      products: productsWithReputation,
      page,
      pages: Math.ceil(count / pageSize),
      total: count,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Fetch single product
// @route   GET /api/products/:id
// @access  Public
const getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id).populate('vendor', 'name email avatar');

    if (product) {
      // Calculate soldToday dynamically
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      const ordersToday = await Order.find({
        createdAt: { $gte: today },
        'orderItems.product': product._id,
        orderStatus: { $nin: ['Cancelled'] }
      });

      let soldToday = 0;
      ordersToday.forEach(order => {
        order.orderItems.forEach(item => {
          if (item.product.toString() === product._id.toString()) {
            soldToday += item.qty;
          }
        });
      });

      const prodObj = product.toObject();
      if (prodObj.vendor) {
        prodObj.vendor.reputation = await getVendorReputation(prodObj.vendor._id);
      }

      res.json({ ...prodObj, soldToday });
    } else {
      res.status(404);
      throw new Error('Product not found');
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Create a product
// @route   POST /api/products
// @access  Private/Vendor
const createProduct = async (req, res, next) => {
  try {
    if (req.user.role === 'vendor' && req.user.vendorStatus !== 'approved') {
      res.status(403);
      throw new Error('Your vendor account is pending approval or has been suspended/rejected');
    }

    const { name, price, description, images, category, stock } = req.body;

    const product = new Product({
      name: name || 'Sample name',
      price: price || 0,
      vendor: req.user._id,
      images: images || ['/images/sample.jpg'],
      category: category || 'Sample category',
      stock: stock || 0,
      description: description || 'Sample description',
    });

    const createdProduct = await product.save();
    res.status(201).json(createdProduct);
  } catch (error) {
    next(error);
  }
};

// @desc    Update a product
// @route   PUT /api/products/:id
// @access  Private/Vendor
const updateProduct = async (req, res, next) => {
  try {
    if (req.user.role === 'vendor' && req.user.vendorStatus !== 'approved') {
      res.status(403);
      throw new Error('Your vendor account is pending approval or has been suspended/rejected');
    }

    const { name, price, description, images, category, stock } = req.body;

    const product = await Product.findById(req.params.id);

    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }

    // Check ownership: Must be admin or the vendor who created it
    if (product.vendor.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      res.status(403);
      throw new Error('You can only update your own products');
    }

    product.name = name || product.name;
    product.price = price || product.price;
    product.description = description || product.description;
    product.images = images || product.images;
    product.category = category || product.category;
    product.stock = stock !== undefined ? stock : product.stock;

    const updatedProduct = await product.save();
    res.json(updatedProduct);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a product
// @route   DELETE /api/products/:id
// @access  Private/Vendor
const deleteProduct = async (req, res, next) => {
  try {
    if (req.user.role === 'vendor' && req.user.vendorStatus !== 'approved') {
      res.status(403);
      throw new Error('Your vendor account is pending approval or has been suspended/rejected');
    }

    const product = await Product.findById(req.params.id);

    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }

    // Check ownership
    if (product.vendor.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      res.status(403);
      throw new Error('You can only delete your own products');
    }

    await product.deleteOne();
    res.json({ message: 'Product removed' });
  } catch (error) {
    next(error);
  }
};

// @desc    Report a product
// @route   POST /api/products/:id/report
// @access  Private/Customer
const reportProduct = async (req, res, next) => {
  try {
    const { reason } = req.body;
    if (!reason || reason.trim() === '') {
      res.status(400);
      throw new Error('Please provide a reason for reporting');
    }

    const product = await Product.findById(req.params.id);
    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }

    // Check if user already reported this product
    const alreadyReported = product.reports.some(r => r.user.toString() === req.user._id.toString());
    if (alreadyReported) {
      res.status(400);
      throw new Error('You have already reported this product');
    }

    product.reports.push({
      user: req.user._id,
      reason
    });

    await product.save();
    res.json({ message: 'Product reported successfully' });
  } catch (error) {
    next(error);
  }
};

// @desc    Get a surprise random product
// @route   GET /api/products/surprise
// @access  Public
const getSurpriseProduct = async (req, res, next) => {
  try {
    const randomProduct = await Product.aggregate([{ $sample: { size: 1 } }]);
    if (randomProduct && randomProduct.length > 0) {
      res.json(randomProduct[0]);
    } else {
      res.status(404);
      throw new Error('No products found');
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Increment views for a product
// @route   POST /api/products/:id/view
// @access  Public
const incrementViews = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }
    
    product.views = (product.views || 0) + 1;
    await product.save();
    res.json({ message: 'View incremented', views: product.views });
  } catch (error) {
    next(error);
  }
};

// @desc    Increment wishlist count for a product
// @route   POST /api/products/:id/wishlist
// @access  Public
const incrementWishlist = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }
    
    product.wishlistCount = (product.wishlistCount || 0) + 1;
    await product.save();
    res.json({ message: 'Wishlist count incremented', wishlistCount: product.wishlistCount });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  reportProduct,
  getSurpriseProduct,
  incrementViews,
  incrementWishlist,
};
