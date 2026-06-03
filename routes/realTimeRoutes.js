import express from 'express';
import { startRealTimeInterview, submitRealTimeAnswer } from '../controllers/realTimeInterviewController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/start').post(protect, startRealTimeInterview);
router.route('/answer').post(protect, submitRealTimeAnswer);

export default router;
