const User = require('../models/User');
const generateToken = require('../utils/generateToken');

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res, next) => {
  try {
    const { 
      name, email, password, role,
      businessName, businessEmail, phoneNumber, businessAddress, 
      productCategory, businessDescription, gstNumber, identityProof, storeLogo 
    } = req.body;

    const userExists = await User.findOne({ email });

    if (userExists) {
      res.status(400);
      throw new Error('User already exists');
    }

    // Role validation
    const assignedRole = role && ['customer', 'vendor'].includes(role) ? role : 'customer';

    if (assignedRole === 'vendor') {
      if (!businessName || !name || !businessEmail || !phoneNumber || !businessAddress || !productCategory || !businessDescription) {
        res.status(400);
        throw new Error('Please fill in all required vendor business fields');
      }
    }

    const user = await User.create({
      name,
      email,
      password,
      role: assignedRole,
      vendorStatus: assignedRole === 'vendor' ? 'pending' : 'approved',
    });

    if (user) {
      if (assignedRole === 'vendor') {
        const VendorApplication = require('../models/VendorApplication');
        await VendorApplication.create({
          userId: user._id,
          businessName,
          ownerName: name,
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

      generateToken(res, user._id);

      res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        vendorStatus: user.vendorStatus,
      });
    } else {
      res.status(400);
      throw new Error('Invalid user data');
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (user) {
      if (user.isSuspended) {
        res.status(403);
        throw new Error('Your account has been suspended');
      }

      if (await user.matchPassword(password)) {
        generateToken(res, user._id);

        res.json({
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          vendorStatus: user.vendorStatus,
        });
      } else {
        res.status(401);
        throw new Error('Invalid email or password');
      }
    } else {
      res.status(401);
      throw new Error('Invalid email or password');
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Logout user / clear cookie
// @route   POST /api/auth/logout
// @access  Public
const logoutUser = (req, res) => {
  res.cookie('jwt', '', {
    httpOnly: true,
    expires: new Date(0),
  });
  res.status(200).json({ message: 'Logged out successfully' });
};

// @desc    Get user profile
// @route   GET /api/auth/profile
// @access  Private
const getUserProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);

    if (user) {
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        vendorStatus: user.vendorStatus,
      });
    } else {
      res.status(404);
      throw new Error('User not found');
    }
  } catch (error) {
    next(error);
  }
};

module.exports = {
  registerUser,
  loginUser,
  logoutUser,
  getUserProfile,
};
