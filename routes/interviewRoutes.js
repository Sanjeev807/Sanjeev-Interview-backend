import express from 'express';
import { createInterview, getMyInterviews } from '../controllers/interviewController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
  .post(protect, createInterview)
  .get(protect, getMyInterviews);

export default router;
