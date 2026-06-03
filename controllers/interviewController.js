import asyncHandler from '../middleware/asyncHandler.js';
import Interview from '../models/Interview.js';
import Question from '../models/Question.js';
import GlobalQuestion from '../models/GlobalQuestion.js';
import AuditLog from '../models/AuditLog.js';
import { generateQuestionsFromGemini } from '../utils/gemini.js';
import { getCache, setCache } from '../utils/redis.js';

// @desc    Create a new interview and generate questions (Hybrid DB + AI)
// @route   POST /api/interviews
// @access  Private
const createInterview = asyncHandler(async (req, res) => {
  const { role, difficulty } = req.body;

  if (!role || !difficulty) {
    res.status(400);
    throw new Error('Role and difficulty are required');
  }

  // Determine time limit based on difficulty
  const timeLimit = difficulty === 'Advanced' ? 45 : (difficulty === 'Intermediate' ? 30 : 20);

  // 1. Create Interview Record
  const interview = await Interview.create({
    user: req.user._id,
    role,
    difficulty,
    timeLimit,
    status: 'In Progress',
  });

  // 2. Try fetching from Global Question Bank first
  let questionsToInsert = [];
  const existingQuestions = await GlobalQuestion.aggregate([
    { $match: { role, difficulty } },
    { $sample: { size: 10 } }
  ]);

  if (existingQuestions.length >= 10) {
    // Used cached bank
    questionsToInsert = existingQuestions.map((q) => ({
      interview: interview._id,
      questionText: q.questionText,
      expectedHints: q.expectedHints,
    }));
    
    // Update frequency
    await GlobalQuestion.updateMany(
      { _id: { $in: existingQuestions.map(q => q._id) } },
      { $inc: { frequencyAsked: 1 } }
    );
  } else {
    // 3. Generate using Gemini if not enough in DB
    const generatedQuestions = await generateQuestionsFromGemini(role, difficulty);
    
    questionsToInsert = generatedQuestions.map((q) => ({
      interview: interview._id,
      questionText: q.questionText,
      expectedHints: q.expectedHints,
    }));

    // Seed the global bank asynchronously
    const bankData = generatedQuestions.map(q => ({
      role, difficulty, questionText: q.questionText, expectedHints: q.expectedHints
    }));
    GlobalQuestion.insertMany(bankData, { ordered: false }).catch(() => {}); // ignore duplicates
  }

  // Save to current interview
  const savedQuestions = await Question.insertMany(questionsToInsert);

  await AuditLog.create({
    user: req.user._id,
    action: 'CREATE_INTERVIEW',
    resource: 'Interview',
    details: { interviewId: interview._id, role, difficulty },
    ipAddress: req.ip,
  });

  res.status(201).json({
    interviewId: interview._id,
    role: interview.role,
    difficulty: interview.difficulty,
    timeLimit: interview.timeLimit,
    questions: savedQuestions.map(q => ({
      _id: q._id,
      questionText: q.questionText
    })),
  });
});

// @desc    Get all interviews for logged in user (with Redis Caching)
// @route   GET /api/interviews
// @access  Private
const getMyInterviews = asyncHandler(async (req, res) => {
  const cacheKey = `interviews_${req.user._id}`;
  const cachedData = await getCache(cacheKey);

  if (cachedData) {
    return res.json(cachedData);
  }

  const interviews = await Interview.find({ user: req.user._id }).sort({ createdAt: -1 });
  
  await setCache(cacheKey, interviews, 300); // cache for 5 minutes
  res.json(interviews);
});

export { createInterview, getMyInterviews };
