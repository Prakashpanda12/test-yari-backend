import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { PendingUser } from '../models/PendingUser.js';
import { config } from '../config/index.js';
import ApiError from '../utils/ApiError.js';
import * as emailService from './email.service.js';

interface TokenPayload {
  id: string;
  email: string;
}

const generateToken = (payload: TokenPayload): string => {
  return jwt.sign(payload, config.jwt.secret, {
    expiresIn: config.jwt.expiresIn as any,
  });
};

const generateOTP = (): string => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

const validateEmailDomain = (email: string) => {
  const domain = email.split('@')[1]?.toLowerCase();
  const isGmail = domain === 'gmail.com';
  const isYahoo = domain && (domain === 'yahoo.com' || domain.startsWith('yahoo.'));
  
  if (!isGmail && !isYahoo) {
    throw new ApiError(400, 'Only @gmail.com and @yahoo.com emails are allowed');
  }
};

export const register = async (userData: any) => {
  // 1. Domain Restriction
  validateEmailDomain(userData.email);

  // 2. Check if already a verified user
  if (await User.findOne({ email: userData.email })) {
    throw new ApiError(400, 'Email already registered and verified');
  }

  const otp = generateOTP();
  const otpExpiry = new Date(Date.now() + 15 * 60 * 1000); // 15 mins

  // 3. Upsert into PendingUser (allows re-registration)
  // We hash the password here because we are using findOneAndUpdate which bypasses 'save' hooks
  const hashedPassword = await bcrypt.hash(userData.password, 10);
  
  await PendingUser.findOneAndUpdate(
    { email: userData.email },
    { 
      ...userData, 
      password: hashedPassword,
      otp, 
      otpExpiry,
      createdAt: new Date() // Reset TTL on re-registration
    },
    { upsert: true, new: true }
  );

  try {
    await emailService.sendVerificationEmail(userData.email, otp);
  } catch (error) {
    console.error('Failed to send verification email:', error);
  }

  return { message: 'Verification OTP sent to email' };
};

export const verifyOTP = async (email: string, otp: string) => {
  const pending = await PendingUser.findOne({ email });
  
  if (!pending) {
    throw new ApiError(404, 'Registration session expired or not found. Please register again.');
  }

  if (pending.otp !== otp) {
    throw new ApiError(400, 'Invalid OTP');
  }

  if (new Date() > pending.otpExpiry) {
    throw new ApiError(400, 'OTP expired');
  }

  // 4. Transfer to User collection
  const user = await User.create({
    name: pending.name,
    email: pending.email,
    password: pending.password, // already hashed
    targetExams: [pending.targetExam], // Wrap in array for new schema
  });

  // 5. Delete from PendingUser
  await PendingUser.deleteOne({ email });

  const token = generateToken({ id: user._id.toString(), email: user.email });
  
  const userResponse = user.toObject();
  delete (userResponse as any).password;

  return { user: userResponse, token };
};

export const resendOTP = async (email: string) => {
  const pending = await PendingUser.findOne({ email });
  
  if (!pending) {
    throw new ApiError(404, 'Registration session expired. Please register again.');
  }

  const otp = generateOTP();
  const otpExpiry = new Date(Date.now() + 15 * 60 * 1000);

  pending.otp = otp;
  pending.otpExpiry = otpExpiry;
  pending.createdAt = new Date(); // Reset TTL
  await pending.save();

  await emailService.sendVerificationEmail(email, otp);

  return { message: 'New OTP sent to email' };
};

export const login = async (credentials: any) => {
  const user = await User.findOne({ email: credentials.email }).select('+password');
  
  if (!user || !(await (user as any).isPasswordCorrect(credentials.password))) {
    throw new ApiError(401, 'Invalid email or password');
  }
  
  // No need to check isVerified - all users in User collection are verified
  
  const token = generateToken({ id: user._id.toString(), email: user.email });
  
  const userResponse = user.toObject();
  delete (userResponse as any).password;
  
  return { user: userResponse, token };
};
