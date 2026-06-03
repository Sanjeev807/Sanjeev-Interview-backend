import asyncHandler from '../middleware/asyncHandler.js';
import Interview from '../models/Interview.js';
import Question from '../models/Question.js';
import Answer from '../models/Answer.js';
import GlobalQuestion from '../models/GlobalQuestion.js';
import { generateQuestionsFromGemini, evaluateRealTimeAnswer } from '../utils/gemini.js';

// @desc    Create a new real-time interview
// @route   POST /api/realtime/start
// @access  Private
const startRealTimeInterview = asyncHandler(async (req, res) => {
  const { role, difficulty } = req.body;

  if (!role || !difficulty) {
    res.status(400);
    throw new Error('Role and difficulty are required');
  }

  const interview = await Interview.create({
    user: req.user._id,
    role,
    difficulty,
    type: 'realtime',
    status: 'In Progress',
  });

  let questionsToInsert = [];
  const existingQuestions = await GlobalQuestion.aggregate([
    { $match: { role, difficulty } },
    { $sample: { size: 10 } }
  ]);

  if (existingQuestions.length >= 10) {
    questionsToInsert = existingQuestions.map((q) => ({
      interview: interview._id,
      questionText: q.questionText,
      expectedHints: q.expectedHints,
    }));
    await GlobalQuestion.updateMany(
      { _id: { $in: existingQuestions.map(q => q._id) } },
      { $inc: { frequencyAsked: 1 } }
    );
  } else {
    const generatedQuestions = await generateQuestionsFromGemini(role, difficulty);
    questionsToInsert = generatedQuestions.map((q) => ({
      interview: interview._id,
      questionText: q.questionText,
      expectedHints: q.expectedHints,
    }));
    
    const bankData = generatedQuestions.map(q => ({
      role, difficulty, questionText: q.questionText, expectedHints: q.expectedHints
    }));
    GlobalQuestion.insertMany(bankData, { ordered: false }).catch(() => {});
  }

  const savedQuestions = await Question.insertMany(questionsToInsert);

  res.status(201).json({
    interviewId: interview._id,
    role: interview.role,
    difficulty: interview.difficulty,
    questions: savedQuestions.map(q => ({
      _id: q._id,
      questionText: q.questionText
    })),
  });
});

// @desc    Submit a spoken answer for real-time evaluation
// @route   POST /api/realtime/answer
// @access  Private
const submitRealTimeAnswer = asyncHandler(async (req, res) => {
  const { interviewId, questionId, audioTranscript } = req.body;

  if (!interviewId || !questionId || !audioTranscript) {
    res.status(400);
    throw new Error('Interview ID, Question ID, and Audio Transcript are required');
  }

  const interview = await Interview.findById(interviewId);
  if (!interview) {
    res.status(404);
    throw new Error('Interview not found');
  }

  if (interview.user.toString() !== req.user._id.toString()) {
    res.status(401);
    throw new Error('Not authorized for this interview');
  }

  const question = await Question.findById(questionId);
  if (!question) {
    res.status(404);
    throw new Error('Question not found');
  }

  // 1. Evaluate using Gemini
  const evaluation = await evaluateRealTimeAnswer(question.questionText, audioTranscript);

  // 2. Save Answer
  const answer = await Answer.create({
    question: questionId,
    userAnswer: audioTranscript,
    audioTranscript: audioTranscript,
    isCorrect: evaluation.isCorrect,
    score: evaluation.score,
    strengths: evaluation.strengths,
    weaknesses: evaluation.weaknesses,
    suggestions: evaluation.suggestions,
  });

  // 3. Update overall score dynamically
  const allAnswers = await Answer.find({ question: { $in: await Question.find({ interview: interviewId }).select('_id') } });
  const totalScore = allAnswers.reduce((acc, curr) => acc + curr.score, 0);
  interview.finalScore = Math.round((totalScore / (allAnswers.length * 10)) * 100);
  await interview.save();

  res.status(201).json({
    answerId: answer._id,
    isCorrect: answer.isCorrect,
    score: answer.score,
    strengths: answer.strengths,
    weaknesses: answer.weaknesses,
    suggestions: answer.suggestions,
    overallScore: interview.finalScore
  });
});

export { startRealTimeInterview, submitRealTimeAnswer };
