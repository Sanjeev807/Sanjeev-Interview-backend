import mongoose from 'mongoose';

const globalQuestionSchema = new mongoose.Schema(
  {
    role: {
      type: String,
      required: true,
    },
    difficulty: {
      type: String,
      required: true,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
    },
    questionText: {
      type: String,
      required: true,
      unique: true,
    },
    expectedHints: {
      type: String,
      required: true,
    },
    frequencyAsked: {
      type: Number,
      default: 0,
    }
  },
  {
    timestamps: true,
  }
);

const GlobalQuestion = mongoose.model('GlobalQuestion', globalQuestionSchema);
export default GlobalQuestion;
