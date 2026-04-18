import jwt from 'jsonwebtoken';
import { User, IUser } from '../models/User.js';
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

export const register = async (userData: any) => {
  if (await User.findOne({ email: userData.email })) {
    throw new ApiError(400, 'Email already taken');
  }

  const otp = generateOTP();
  const otpExpiry = new Date(Date.now() + 15 * 60 * 1000); // 15 mins

  const user = await User.create({
    ...userData,
    otp,
    otpExpiry,
    isVerified: false,
  });

  try {
    await emailService.sendVerificationEmail(user.email, otp);
  } catch (error) {
    // If email fails, we still created the user, but they'll need to resend OTP
    console.error('Failed to send verification email:', error);
  }

  const userResponse = user.toObject();
  delete (userResponse as any).password;
  delete (userResponse as any).otp;
  delete (userResponse as any).otpExpiry;

  return { 
    user: userResponse, 
    message: 'Verification OTP sent to email' 
  };
};

export const verifyOTP = async (email: string, otp: string) => {
  const user = await User.findOne({ email }).select('+otp +otpExpiry');
  
  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  if (user.isVerified) {
    throw new ApiError(400, 'Email already verified');
  }

  if (user.otp !== otp) {
    throw new ApiError(400, 'Invalid OTP');
  }

  if (user.otpExpiry && new Date() > user.otpExpiry) {
    throw new ApiError(400, 'OTP expired');
  }

  user.isVerified = true;
  user.otp = undefined;
  user.otpExpiry = undefined;
  await user.save();

  const token = generateToken({ id: user._id.toString(), email: user.email });
  
  const userResponse = user.toObject();
  delete (userResponse as any).password;

  return { user: userResponse, token };
};

export const resendOTP = async (email: string) => {
  const user = await User.findOne({ email });
  
  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  if (user.isVerified) {
    throw new ApiError(400, 'Email already verified');
  }

  const otp = generateOTP();
  const otpExpiry = new Date(Date.now() + 15 * 60 * 1000);

  user.otp = otp;
  user.otpExpiry = otpExpiry;
  await user.save();

  await emailService.sendVerificationEmail(user.email, otp);

  return { message: 'New OTP sent to email' };
};

export const login = async (credentials: any) => {
  const user = await User.findOne({ email: credentials.email }).select('+password');
  
  if (!user || !(await (user as any).isPasswordCorrect(credentials.password))) {
    throw new ApiError(401, 'Invalid email or password');
  }
  
  if (!user.isVerified) {
    throw new ApiError(401, 'Please verify your email to login');
  }
  
  const token = generateToken({ id: user._id.toString(), email: user.email });
  
  const userResponse = user.toObject();
  delete (userResponse as any).password;
  
  return { user: userResponse, token };
};
