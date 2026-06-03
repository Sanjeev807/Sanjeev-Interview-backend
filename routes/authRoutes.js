import express from 'express';
import { registerUser, loginUser, logoutUser, refreshToken, getUserProfile } from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     summary: Register a new user
 *     tags: [Auth]
 */
router.post('/register', authLimiter, registerUser);

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Authenticate a user
 *     tags: [Auth]
 */
router.post('/login', authLimiter, loginUser);

router.post('/logout', protect, logoutUser);
router.post('/refresh', refreshToken);
router.route('/profile').get(protect, getUserProfile);

export default router;
