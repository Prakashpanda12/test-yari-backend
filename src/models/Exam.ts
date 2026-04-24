import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IExamSubject {
  name: string;
  slug: string;
  totalQuestions: number;
  marksPerQuestion: number;
  negativeMarking: number;
  duration: number; // minutes for this section
}

export interface IExam extends Document {
  name: string;
  slug: string;
  category: 'central' | 'state';
  state: string | null;
  organization: string;
  description: string;
  subjects: IExamSubject[];
  totalDuration: number;
  totalQuestions: number;
  totalMarks: number;
  negativeMarking: number;
  examDate: Date | null;
  notificationDate: Date | null;
  status: 'active' | 'upcoming' | 'archived';
  icon: string;
  tags: string[];
  isPublished: boolean;
  createdBy: Types.ObjectId;
}

const examSubjectSchema = new Schema<IExamSubject>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, trim: true },
    totalQuestions: { type: Number, required: true, min: 1 },
    marksPerQuestion: { type: Number, required: true, min: 0 },
    negativeMarking: { type: Number, default: 0, min: 0 },
    duration: { type: Number, default: 0, min: 0 },
  },
  { _id: false }
);

const examSchema = new Schema<IExam>(
  {
    name: {
      type: String,
      required: [true, 'Exam name is required'],
      trim: true,
    },
    slug: {
      type: String,
      required: [true, 'Slug is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    category: {
      type: String,
      enum: ['central', 'state'],
      required: [true, 'Category is required'],
    },
    state: {
      type: String,
      default: null,
      trim: true,
    },
    organization: {
      type: String,
      required: [true, 'Organization is required'],
      trim: true,
    },
    description: {
      type: String,
      default: '',
    },
    subjects: {
      type: [examSubjectSchema],
      default: [],
    },
    totalDuration: {
      type: Number,
      required: [true, 'Duration is required'],
      min: 1,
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
    negativeMarking: {
      type: Number,
      default: 0,
      min: 0,
    },
    examDate: {
      type: Date,
      default: null,
    },
    notificationDate: {
      type: Date,
      default: null,
    },
    status: {
      type: String,
      enum: ['active', 'upcoming', 'archived'],
      default: 'active',
    },
    icon: {
      type: String,
      default: '',
    },
    tags: {
      type: [String],
      default: [],
    },
    isPublished: {
      type: Boolean,
      default: false,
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

// Indexes for efficient querying
examSchema.index({ category: 1, status: 1 });
examSchema.index({ isPublished: 1 });
examSchema.index({ tags: 1 });

export const Exam = mongoose.model<IExam>('Exam', examSchema);
