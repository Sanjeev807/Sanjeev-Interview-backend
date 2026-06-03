import mongoose from 'mongoose';

const answerSchema = new mongoose.Schema(
  {
    question: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: 'Question',
    },
    userAnswer: {
      type: String,
      required: true,
    },
    audioTranscript: {
      type: String,
    },
    isCorrect: {
      type: Boolean,
      default: false,
    },
    score: {
      type: Number,
      required: true,
    },
    strengths: {
      type: String,
      required: true,
    },
    weaknesses: {
      type: String,
      required: true,
    },
    suggestions: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

const Answer = mongoose.model('Answer', answerSchema);
export default Answer;
