import { Request, Response } from 'express';
import * as authService from '../services/auth.service.js';
import catchAsync from '../utils/catchAsync.js';
import ApiResponse from '../utils/ApiResponse.js';

export const register = catchAsync(async (req: Request, res: Response) => {
  const result = await authService.register(req.body);
  res.status(201).json(new ApiResponse(201, result, 'Verification OTP sent to email'));
});

export const login = catchAsync(async (req: Request, res: Response) => {
  const result = await authService.login(req.body);
  res.status(200).json(new ApiResponse(200, result, 'User logged in successfully'));
});

export const verifyOTP = catchAsync(async (req: Request, res: Response) => {
  const result = await authService.verifyOTP(req.body.email, req.body.otp);
  res.status(200).json(new ApiResponse(200, result, 'Email verified successfully'));
});

export const resendOTP = catchAsync(async (req: Request, res: Response) => {
  const result = await authService.resendOTP(req.body.email);
  res.status(200).json(new ApiResponse(200, result, 'OTP resent successfully'));
});
