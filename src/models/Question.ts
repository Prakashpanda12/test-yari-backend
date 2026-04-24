import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IQuestionOption {
  text: string;
  isCorrect: boolean;
}

export interface IQuestion extends Document {
  examId: Types.ObjectId;
  subject: string;
  topic: string;
  subtopic: string;
  difficulty: 'easy' | 'medium' | 'hard';
  language: 'en' | 'hi';

  stem: string;
  options: IQuestionOption[];
  explanation: string;

  source: 'ai-generated' | 'manual' | 'pyq';
  aiModel: string | null;
  year: number | null;
  tags: string[];

  status: 'draft' | 'review' | 'approved' | 'rejected' | 'published';
  reviewedBy: Types.ObjectId | null;
  flagCount: number;
  attemptCount: number;
  correctRate: number;

  createdBy: Types.ObjectId;
}

const questionOptionSchema = new Schema<IQuestionOption>(
  {
    text: { type: String, required: true },
    isCorrect: { type: Boolean, required: true, default: false },
  },
  { _id: false }
);

const questionSchema = new Schema<IQuestion>(
  {
    examId: {
      type: Schema.Types.ObjectId,
      ref: 'Exam',
      required: [true, 'Exam ID is required'],
      index: true,
    },
    subject: {
      type: String,
      required: [true, 'Subject is required'],
      trim: true,
    },
    topic: {
      type: String,
      required: [true, 'Topic is required'],
      trim: true,
    },
    subtopic: {
      type: String,
      default: '',
      trim: true,
    },
    difficulty: {
      type: String,
      enum: ['easy', 'medium', 'hard'],
      required: [true, 'Difficulty is required'],
    },
    language: {
      type: String,
      enum: ['en', 'hi'],
      default: 'en',
    },
    stem: {
      type: String,
      required: [true, 'Question stem is required'],
    },
    options: {
      type: [questionOptionSchema],
      validate: {
        validator: (v: IQuestionOption[]) => v.length === 4,
        message: 'Question must have exactly 4 options',
      },
    },
    explanation: {
      type: String,
      default: '',
    },
    source: {
      type: String,
      enum: ['ai-generated', 'manual', 'pyq'],
      default: 'manual',
    },
    aiModel: {
      type: String,
      default: null,
    },
    year: {
      type: Number,
      default: null,
    },
    tags: {
      type: [String],
      default: [],
    },
    status: {
      type: String,
      enum: ['draft', 'review', 'approved', 'rejected', 'published'],
      default: 'draft',
    },
    reviewedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    flagCount: {
      type: Number,
      default: 0,
    },
    attemptCount: {
      type: Number,
      default: 0,
    },
    correctRate: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Compound indexes for common query patterns
questionSchema.index({ examId: 1, subject: 1, status: 1 });
questionSchema.index({ examId: 1, difficulty: 1 });
questionSchema.index({ status: 1 });
questionSchema.index({ source: 1 });
questionSchema.index({ tags: 1 });

export const Question = mongoose.model<IQuestion>('Question', questionSchema);
