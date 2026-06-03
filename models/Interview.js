import mongoose from 'mongoose';

const interviewSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: 'User',
    },
    role: {
      type: String,
      required: true,
      enum: ['Frontend Developer', 'Backend Developer', 'Full Stack Developer', 'MERN Stack Developer'],
    },
    difficulty: {
      type: String,
      required: true,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
    },
    status: {
      type: String,
      required: true,
      enum: ['Pending', 'In Progress', 'Completed'],
      default: 'Pending',
    },
    type: {
      type: String,
      enum: ['standard', 'realtime'],
      default: 'standard',
    },
    finalScore: {
      type: Number,
      default: 0,
    },
    timeLimit: {
      type: Number, // In minutes
      default: 30,
    },
    timeSpent: {
      type: Number, // In seconds
      default: 0,
    }
  },
  {
    timestamps: true,
  }
);

const Interview = mongoose.model('Interview', interviewSchema);
export default Interview;
