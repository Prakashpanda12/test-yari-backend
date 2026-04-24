import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IMockTestSection {
  name: string;
  questionIds: Types.ObjectId[];
  totalQuestions: number;
  duration: number;
  marksPerQuestion: number;
  negativeMarking: number;
}

export interface IMockTest extends Document {
  examId: Types.ObjectId;
  title: string;
  slug: string;
  description: string;
  type: 'full' | 'sectional' | 'topic' | 'pyq' | 'daily';

  sections: IMockTestSection[];

  totalQuestions: number;
  totalMarks: number;
  duration: number;

  isFree: boolean;
  difficulty: 'easy' | 'medium' | 'hard' | 'mixed';
  attemptCount: number;
  avgScore: number;

  status: 'draft' | 'published' | 'archived';
  isPublished: boolean;
  publishedAt: Date | null;

  createdBy: Types.ObjectId;
}

const mockTestSectionSchema = new Schema<IMockTestSection>(
  {
    name: { type: String, required: true, trim: true },
    questionIds: [{ type: Schema.Types.ObjectId, ref: 'Question' }],
    totalQuestions: { type: Number, required: true, min: 0 },
    duration: { type: Number, default: 0, min: 0 },
    marksPerQuestion: { type: Number, required: true, min: 0 },
    negativeMarking: { type: Number, default: 0, min: 0 },
  },
  { _id: false }
);

const mockTestSchema = new Schema<IMockTest>(
  {
    examId: {
      type: Schema.Types.ObjectId,
      ref: 'Exam',
      required: [true, 'Exam ID is required'],
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
    },
    slug: {
      type: String,
      required: [true, 'Slug is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    description: {
      type: String,
      default: '',
    },
    type: {
      type: String,
      enum: ['full', 'sectional', 'topic', 'pyq', 'daily'],
      default: 'full',
    },
    sections: {
      type: [mockTestSectionSchema],
      default: [],
    },
    totalQuestions: {
      type: Number,
      required: [true, 'Total questions is required'],
      min: 1,
    },
    totalMarks: {
      type: Number,
      required: [true, 'Total marks is required'],
      min: 1,
    },
    duration: {
      type: Number,
      required: [true, 'Duration is required'],
      min: 1,
    },
    isFree: {
      type: Boolean,
      default: true,
    },
    difficulty: {
      type: String,
      enum: ['easy', 'medium', 'hard', 'mixed'],
      default: 'mixed',
    },
    attemptCount: {
      type: Number,
      default: 0,
    },
    avgScore: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ['draft', 'published', 'archived'],
      default: 'draft',
    },
    isPublished: {
      type: Boolean,
      default: false,
    },
    publishedAt: {
      type: Date,
      default: null,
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

// Indexes
mockTestSchema.index({ examId: 1, status: 1 });
mockTestSchema.index({ isPublished: 1 });
mockTestSchema.index({ type: 1 });

export const MockTest = mongoose.model<IMockTest>('MockTest', mockTestSchema);
