import express from 'express';
import { getUsers, getAuditLogs, getPlatformStats } from '../controllers/adminController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.route('/users').get(protect, authorize('admin'), getUsers);
router.route('/logs').get(protect, authorize('admin'), getAuditLogs);
router.route('/stats').get(protect, authorize('admin'), getPlatformStats);

export default router;
