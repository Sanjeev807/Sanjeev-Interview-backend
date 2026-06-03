import asyncHandler from '../middleware/asyncHandler.js';
import Interview from '../models/Interview.js';
import Question from '../models/Question.js';
import Answer from '../models/Answer.js';

// @desc    Generate summary report for an interview
// @route   GET /api/reports/:interviewId
// @access  Private
const getInterviewReport = asyncHandler(async (req, res) => {
  const { interviewId } = req.params;

  const interview = await Interview.findById(interviewId);

  if (!interview) {
    res.status(404);
    throw new Error('Interview not found');
  }

  if (interview.user.toString() !== req.user._id.toString()) {
    res.status(401);
    throw new Error('Not authorized to view this report');
  }

  // Fetch all questions for this interview
  const questions = await Question.find({ interview: interviewId });
  const questionIds = questions.map(q => q._id);

  // Fetch all answers for these questions
  const answers = await Answer.find({ question: { $in: questionIds } });

  if (answers.length === 0) {
    res.status(400);
    throw new Error('No answers submitted for this interview yet');
  }

  // Calculate overall score
  const totalScore = answers.reduce((acc, ans) => acc + ans.score, 0);
  const averageScore = Number((totalScore / answers.length).toFixed(2));

  // Update interview status and final score if all questions answered (assuming 10 questions)
  if (answers.length === questions.length) {
    interview.status = 'Completed';
    interview.finalScore = averageScore;
    await interview.save();
  }

  // Aggregate weak and strong topics based on score thresholds
  const weakAreas = [];
  const strongAreas = [];

  const detailedReport = questions.map((q) => {
    const ans = answers.find(a => a.question.toString() === q._id.toString());
    if (ans) {
        if (ans.score >= 8) {
            strongAreas.push({ question: q.questionText, score: ans.score });
        } else if (ans.score <= 5) {
            weakAreas.push({ question: q.questionText, score: ans.score });
        }
    }
    
    return {
      question: q.questionText,
      expectedHints: q.expectedHints,
      userAnswer: ans ? ans.userAnswer : null,
      score: ans ? ans.score : null,
      strengths: ans ? ans.strengths : null,
      weaknesses: ans ? ans.weaknesses : null,
      suggestions: ans ? ans.suggestions : null,
    };
  });

  res.json({
    interviewId: interview._id,
    role: interview.role,
    difficulty: interview.difficulty,
    status: interview.status,
    finalScore: averageScore,
    totalQuestions: questions.length,
    answeredQuestions: answers.length,
    strongAreas,
    weakAreas,
    details: detailedReport,
  });
});

export { getInterviewReport };
