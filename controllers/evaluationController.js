import asyncHandler from '../middleware/asyncHandler.js';
import Question from '../models/Question.js';
import Answer from '../models/Answer.js';
import { evaluateAnswerWithGemini } from '../utils/gemini.js';
import Interview from '../models/Interview.js';

// @desc    Submit an answer and get AI evaluation
// @route   POST /api/evaluations
// @access  Private
const submitAnswer = asyncHandler(async (req, res) => {
  const { questionId, userAnswer } = req.body;

  if (!questionId || !userAnswer) {
    res.status(400);
    throw new Error('Question ID and User Answer are required');
  }

  // 1. Fetch Question
  const question = await Question.findById(questionId);
  if (!question) {
    res.status(404);
    throw new Error('Question not found');
  }

  // Ensure the interview belongs to the logged in user
  const interview = await Interview.findById(question.interview);
  if (!interview || interview.user.toString() !== req.user._id.toString()) {
    res.status(401);
    throw new Error('Not authorized to answer this question');
  }

  // Check if answer already exists
  const existingAnswer = await Answer.findOne({ question: questionId });
  if (existingAnswer) {
    res.status(400);
    throw new Error('Answer already submitted for this question');
  }

  // 2. Evaluate with Gemini
  const evaluation = await evaluateAnswerWithGemini(question.questionText, userAnswer);

  // 3. Save Answer
  const answer = await Answer.create({
    question: questionId,
    userAnswer,
    score: evaluation.score,
    strengths: evaluation.strengths,
    weaknesses: evaluation.weaknesses,
    suggestions: evaluation.suggestions,
  });

  res.status(201).json(answer);
});

export { submitAnswer };
