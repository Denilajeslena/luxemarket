const Order = require('../models/Order');
const Product = require('../models/Product');
const Cart = require('../models/Cart');

// @desc    Create new order
// @route   POST /api/orders
// @access  Private/Customer
const createOrder = async (req, res, next) => {
  try {
    const { shippingAddress, paymentMethod } = req.body;

    const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
    
    if (!cart || cart.items.length === 0) {
      res.status(400);
      throw new Error('No order items');
    }

    // Verify stock and prepare order items
    const orderItems = [];
    let totalPrice = 0;

    for (const item of cart.items) {
      const product = item.product;
      
      if (!product) continue;

      if (product.stock < item.qty) {
        res.status(400);
        throw new Error(`Insufficient stock for ${product.name}`);
      }

      orderItems.push({
        product: product._id,
        vendor: product.vendor,
        name: product.name,
        qty: item.qty,
        price: product.price
      });

      totalPrice += product.price * item.qty;
      
      // Deduct stock and increment totalSold
      product.stock -= item.qty;
      product.totalSold = (product.totalSold || 0) + item.qty;
      await product.save();
    }

    const order = new Order({
      customer: req.user._id,
      orderItems,
      shippingAddress,
      paymentMethod: paymentMethod || 'COD',
      totalPrice,
      orderStatus: 'Pending'
    });

    const createdOrder = await order.save();

    // Clear cart
    cart.items = [];
    await cart.save();

    res.status(201).json(createdOrder);
  } catch (error) {
    next(error);
  }
};

// @desc    Get logged in user orders
// @route   GET /api/orders/myorders
// @access  Private/Customer
const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ customer: req.user._id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    next(error);
  }
};

// @desc    Get vendor orders
// @route   GET /api/orders/vendor
// @access  Private/Vendor
const getVendorOrders = async (req, res, next) => {
  try {
    // Find all orders where at least one orderItem has this vendor's ID
    const orders = await Order.find({ 'orderItems.vendor': req.user._id })
      .populate('customer', 'name email')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    next(error);
  }
};

// @desc    Get order by ID
// @route   GET /api/orders/:id
// @access  Private
const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('customer', 'name email')
      .populate('orderItems.product', 'images');

    if (!order) {
      res.status(404);
      throw new Error('Order not found');
    }

    // Access control: Only the customer who placed it, a vendor involved, or admin
    const isCustomer = order.customer._id.toString() === req.user._id.toString();
    const isVendor = order.orderItems.some(item => item.vendor.toString() === req.user._id.toString());
    const isAdmin = req.user.role === 'admin';

    if (!isCustomer && !isVendor && !isAdmin) {
      res.status(403);
      throw new Error('Not authorized to view this order');
    }

    res.json(order);
  } catch (error) {
    next(error);
  }
};

// @desc    Update order status
// @route   PUT /api/orders/:id/status
// @access  Private/Vendor or Admin
const updateOrderStatus = async (req, res, next) => {
  try {
    const { status, deliveredAt } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
      res.status(404);
      throw new Error('Order not found');
    }

    // Check authorization
    const isVendor = order.orderItems.some(item => item.vendor.toString() === req.user._id.toString());
    const isAdmin = req.user.role === 'admin';

    if (!isVendor && !isAdmin) {
      res.status(403);
      throw new Error('Not authorized to update this order');
    }

    // Cannot change status if cancelled
    if (order.orderStatus === 'Cancelled') {
      res.status(400);
      throw new Error('Cannot update a cancelled order');
    }

    order.orderStatus = status;
    if (status === 'Delivered') {
      order.deliveredAt = deliveredAt ? new Date(deliveredAt) : Date.now();
      order.paymentStatus = 'completed'; // auto mark payment complete for COD on delivery
    }

    const updatedOrder = await order.save();
    res.json(updatedOrder);
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel order
// @route   PUT /api/orders/:id/cancel
// @access  Private/Customer
const cancelOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      res.status(404);
      throw new Error('Order not found');
    }

    if (order.customer.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error('Not authorized to cancel this order');
    }

    if (order.orderStatus !== 'Pending') {
      res.status(400);
      throw new Error(`Cannot cancel order in ${order.orderStatus} state`);
    }

    order.orderStatus = 'Cancelled';
    
    // Restock items and decrement totalSold
    for (const item of order.orderItems) {
      const product = await Product.findById(item.product);
      if (product) {
        product.stock += item.qty;
        product.totalSold = Math.max(0, (product.totalSold || 0) - item.qty);
        await product.save();
      }
    }

    const updatedOrder = await order.save();
    res.json(updatedOrder);
  } catch (error) {
    next(error);
  }
};

// @desc    Get all orders
// @route   GET /api/orders
// @access  Private/Admin
const getOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({}).populate('customer', 'id name').sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createOrder,
  getMyOrders,
  getVendorOrders,
  getOrderById,
  updateOrderStatus,
  cancelOrder,
  getOrders
};
