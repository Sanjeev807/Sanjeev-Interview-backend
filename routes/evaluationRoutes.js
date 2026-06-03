import express from 'express';
import { submitAnswer } from '../controllers/evaluationController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
  .post(protect, submitAnswer);

export default router;
