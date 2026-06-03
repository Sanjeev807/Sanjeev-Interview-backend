import express from 'express';
import { getInterviewReport } from '../controllers/reportController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/:interviewId')
  .get(protect, getInterviewReport);

export default router;
