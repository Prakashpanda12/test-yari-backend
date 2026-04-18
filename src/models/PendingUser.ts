import mongoose, { Schema, Document } from 'mongoose';
import bcrypt from 'bcryptjs';

export interface IPendingUser extends Document {
  name: string;
  email: string;
  password?: string;
  targetExam: string;
  otp: string;
  otpExpiry: Date;
  createdAt: Date;
}

const pendingUserSchema = new Schema<IPendingUser>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    password: {
      type: String,
      required: true,
    },
    targetExam: {
      type: String,
      required: true,
    },
    otp: {
      type: String,
      required: true,
    },
    otpExpiry: {
      type: Date,
      required: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
      index: { expires: '15m' }, // TTL: Auto-delete after 15 minutes
    },
  },
  {
    timestamps: true,
  }
);

export const PendingUser = mongoose.model<IPendingUser>('PendingUser', pendingUserSchema);
