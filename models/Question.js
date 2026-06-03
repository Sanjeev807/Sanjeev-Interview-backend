import mongoose from 'mongoose';

const questionSchema = new mongoose.Schema(
  {
    interview: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: 'Interview',
    },
    questionText: {
      type: String,
      required: true,
    },
    expectedHints: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

const Question = mongoose.model('Question', questionSchema);
export default Question;
