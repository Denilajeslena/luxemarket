const Cart = require('../models/Cart');
const Product = require('../models/Product');

// Helper to format cart response with totals
const formatCartResponse = (cart) => {
  let totalItems = 0;
  let totalPrice = 0;

  const items = cart.items.map((item) => {
    // If product was deleted, item.product might be null
    if (!item.product) return null;
    
    totalItems += item.qty;
    totalPrice += item.qty * item.product.price;
    
    return {
      _id: item.product._id,
      name: item.product.name,
      price: item.product.price,
      image: item.product.images[0],
      stock: item.product.stock,
      vendor: item.product.vendor,
      qty: item.qty
    };
  }).filter(item => item !== null); // Remove nulls if products were deleted

  return {
    items,
    totalItems,
    totalPrice
  };
};

// @desc    Get user cart
// @route   GET /api/cart
// @access  Private/Customer
const getCart = async (req, res, next) => {
  try {
    let cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
    
    if (!cart) {
      cart = await Cart.create({ user: req.user._id, items: [] });
    }

    res.json(formatCartResponse(cart));
  } catch (error) {
    next(error);
  }
};

// @desc    Add item to cart
// @route   POST /api/cart
// @access  Private/Customer
const addToCart = async (req, res, next) => {
  try {
    const { productId, qty } = req.body;
    
    const product = await Product.findById(productId);
    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }

    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      cart = await Cart.create({ user: req.user._id, items: [] });
    }

    const itemIndex = cart.items.findIndex((item) => item.product.toString() === productId);
    
    if (itemIndex > -1) {
      // Item exists, update quantity
      let newQty = cart.items[itemIndex].qty + Number(qty);
      if (newQty > product.stock) {
         res.status(400);
         throw new Error(`Cannot add more than available stock (${product.stock})`);
      }
      cart.items[itemIndex].qty = newQty;
    } else {
      // New item
      if (Number(qty) > product.stock) {
        res.status(400);
        throw new Error(`Cannot add more than available stock (${product.stock})`);
      }
      cart.items.push({ product: productId, qty: Number(qty) });
    }

    await cart.save();
    cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
    
    res.json(formatCartResponse(cart));
  } catch (error) {
    next(error);
  }
};

// @desc    Update cart item quantity
// @route   PUT /api/cart/:productId
// @access  Private/Customer
const updateCartItem = async (req, res, next) => {
  try {
    const { qty } = req.body;
    const productId = req.params.productId;

    const product = await Product.findById(productId);
    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }

    if (Number(qty) > product.stock) {
      res.status(400);
      throw new Error(`Cannot set quantity higher than available stock (${product.stock})`);
    }

    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      res.status(404);
      throw new Error('Cart not found');
    }

    const itemIndex = cart.items.findIndex((item) => item.product.toString() === productId);
    if (itemIndex > -1) {
      cart.items[itemIndex].qty = Number(qty);
      await cart.save();
    }

    cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
    res.json(formatCartResponse(cart));
  } catch (error) {
    next(error);
  }
};

// @desc    Remove item from cart
// @route   DELETE /api/cart/:productId
// @access  Private/Customer
const removeFromCart = async (req, res, next) => {
  try {
    const productId = req.params.productId;
    let cart = await Cart.findOne({ user: req.user._id });

    if (cart) {
      cart.items = cart.items.filter((item) => item.product.toString() !== productId);
      await cart.save();
    }

    cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
    res.json(formatCartResponse(cart));
  } catch (error) {
    next(error);
  }
};

// @desc    Clear cart
// @route   DELETE /api/cart
// @access  Private/Customer
const clearCart = async (req, res, next) => {
  try {
    let cart = await Cart.findOne({ user: req.user._id });
    
    if (cart) {
      cart.items = [];
      await cart.save();
    }
    
    res.json({ items: [], totalItems: 0, totalPrice: 0 });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart
};
