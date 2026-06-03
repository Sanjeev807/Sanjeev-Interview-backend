import asyncHandler from '../middleware/asyncHandler.js';
import User from '../models/User.js';
import Interview from '../models/Interview.js';
import AuditLog from '../models/AuditLog.js';

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private/Admin
const getUsers = asyncHandler(async (req, res) => {
  const users = await User.find({}).select('-password');
  res.json(users);
});

// @desc    Get all audit logs
// @route   GET /api/admin/logs
// @access  Private/Admin
const getAuditLogs = asyncHandler(async (req, res) => {
  const logs = await AuditLog.find({}).populate('user', 'name email').sort({ createdAt: -1 }).limit(100);
  res.json(logs);
});

// @desc    Get platform stats
// @route   GET /api/admin/stats
// @access  Private/Admin
const getPlatformStats = asyncHandler(async (req, res) => {
  const totalUsers = await User.countDocuments();
  const totalInterviews = await Interview.countDocuments();
  const completedInterviews = await Interview.countDocuments({ status: 'Completed' });

  res.json({
    totalUsers,
    totalInterviews,
    completedInterviews,
  });
});

export { getUsers, getAuditLogs, getPlatformStats };
