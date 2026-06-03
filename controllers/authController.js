import asyncHandler from '../middleware/asyncHandler.js';
import User from '../models/User.js';
import AuditLog from '../models/AuditLog.js';
import generateToken from '../utils/generateToken.js';
import crypto from 'crypto';

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  const userExists = await User.findOne({ email });
  if (userExists) {
    res.status(400);
    throw new Error('User already exists');
  }

  const user = await User.create({
    name,
    email,
    password,
    role: 'user', // default role
  });

  if (user) {
    const token = generateToken(user._id);
    const refreshToken = crypto.randomBytes(40).toString('hex');
    
    user.refreshToken = refreshToken;
    await user.save();

    await AuditLog.create({
      user: user._id,
      action: 'REGISTER',
      resource: 'User',
      ipAddress: req.ip,
    });

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token,
      refreshToken,
    });
  } else {
    res.status(400);
    throw new Error('Invalid user data');
  }
});

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });

  if (user && (await user.matchPassword(password))) {
    const token = generateToken(user._id);
    const refreshToken = crypto.randomBytes(40).toString('hex');
    
    user.refreshToken = refreshToken;
    await user.save();

    await AuditLog.create({
      user: user._id,
      action: 'LOGIN',
      resource: 'Auth',
      ipAddress: req.ip,
    });

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token,
      refreshToken,
    });
  } else {
    res.status(401);
    throw new Error('Invalid email or password');
  }
});

// @desc    Logout user & clear refresh token
// @route   POST /api/auth/logout
// @access  Private
const logoutUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (user) {
    user.refreshToken = null;
    await user.save();
  }

  res.status(200).json({ message: 'Logged out successfully' });
});

// @desc    Refresh JWT Token
// @route   POST /api/auth/refresh
// @access  Public
const refreshToken = asyncHandler(async (req, res) => {
  const { refreshToken: incomingToken } = req.body;

  if (!incomingToken) {
    res.status(401);
    throw new Error('No refresh token provided');
  }

  const user = await User.findOne({ refreshToken: incomingToken });

  if (!user) {
    res.status(403);
    throw new Error('Invalid refresh token');
  }

  const token = generateToken(user._id);
  const newRefreshToken = crypto.randomBytes(40).toString('hex');

  user.refreshToken = newRefreshToken;
  await user.save();

  res.json({
    token,
    refreshToken: newRefreshToken,
  });
});

// @desc    Get user profile
// @route   GET /api/auth/profile
// @access  Private
const getUserProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);

  if (user) {
    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    });
  } else {
    res.status(404);
    throw new Error('User not found');
  }
});

export { registerUser, loginUser, logoutUser, refreshToken, getUserProfile };
