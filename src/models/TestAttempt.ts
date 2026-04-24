import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IAnswerDetail {
  selectedOption: number | null; // 0-3, null = skipped
  isCorrect: boolean;
  timeTaken: number; // seconds
}

export interface ISubjectAnalysis {
  subject: string;
  correct: number;
  wrong: number;
  skipped: number;
  score: number;
  accuracy: number;
}

export interface ITestAttempt extends Document {
  userId: Types.ObjectId;
  testId: Types.ObjectId;
  examId: Types.ObjectId;

  answers: Map<string, IAnswerDetail>;

  score: number;
  totalMarks: number;
  correctCount: number;
  wrongCount: number;
  skippedCount: number;
  accuracy: number;
  timeTaken: number;

  rank: number | null;
  percentile: number | null;

  subjectWise: ISubjectAnalysis[];
  weakTopics: string[];
  strongTopics: string[];

  status: 'in-progress' | 'completed' | 'abandoned';
  startedAt: Date;
  completedAt: Date | null;
}

const answerDetailSchema = new Schema<IAnswerDetail>(
  {
    selectedOption: { type: Number, default: null, min: 0, max: 3 },
    isCorrect: { type: Boolean, default: false },
    timeTaken: { type: Number, default: 0, min: 0 },
  },
  { _id: false }
);

const subjectAnalysisSchema = new Schema<ISubjectAnalysis>(
  {
    subject: { type: String, required: true },
    correct: { type: Number, default: 0 },
    wrong: { type: Number, default: 0 },
    skipped: { type: Number, default: 0 },
    score: { type: Number, default: 0 },
    accuracy: { type: Number, default: 0, min: 0, max: 100 },
  },
  { _id: false }
);

const testAttemptSchema = new Schema<ITestAttempt>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    testId: {
      type: Schema.Types.ObjectId,
      ref: 'MockTest',
      required: true,
      index: true,
    },
    examId: {
      type: Schema.Types.ObjectId,
      ref: 'Exam',
      required: true,
    },
    answers: {
      type: Map,
      of: answerDetailSchema,
      default: new Map(),
    },
    score: { type: Number, default: 0 },
    totalMarks: { type: Number, default: 0 },
    correctCount: { type: Number, default: 0 },
    wrongCount: { type: Number, default: 0 },
    skippedCount: { type: Number, default: 0 },
    accuracy: { type: Number, default: 0, min: 0, max: 100 },
    timeTaken: { type: Number, default: 0 },

    rank: { type: Number, default: null },
    percentile: { type: Number, default: null },

    subjectWise: {
      type: [subjectAnalysisSchema],
      default: [],
    },
    weakTopics: { type: [String], default: [] },
    strongTopics: { type: [String], default: [] },

    status: {
      type: String,
      enum: ['in-progress', 'completed', 'abandoned'],
      default: 'in-progress',
    },
    startedAt: {
      type: Date,
      default: Date.now,
    },
    completedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Compound indexes
testAttemptSchema.index({ userId: 1, testId: 1 });
testAttemptSchema.index({ testId: 1, status: 1 });
testAttemptSchema.index({ userId: 1, examId: 1 });

export const TestAttempt = mongoose.model<ITestAttempt>('TestAttempt', testAttemptSchema);
