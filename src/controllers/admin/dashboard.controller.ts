import { Request, Response } from 'express';
import * as dashboardService from '../../services/admin/dashboard.service.js';
import catchAsync from '../../utils/catchAsync.js';
import ApiResponse from '../../utils/ApiResponse.js';

export const getDashboardStats = catchAsync(async (_req: Request, res: Response) => {
  const result = await dashboardService.getDashboardStats();
  res.status(200).json(new ApiResponse(200, result, 'Dashboard stats fetched successfully'));
});

export const getRecentActivity = catchAsync(async (req: Request, res: Response) => {
  const limit = parseInt(req.query.limit as string) || 10;
  const result = await dashboardService.getRecentActivity(limit);
  res.status(200).json(new ApiResponse(200, result, 'Recent activity fetched successfully'));
});

export const getUsers = catchAsync(async (req: Request, res: Response) => {
  const result = await dashboardService.getUsers(req.query as any);
  res.status(200).json(new ApiResponse(200, result, 'Users fetched successfully'));
});

export const updateUserRole = catchAsync(async (req: Request, res: Response) => {
  const result = await dashboardService.updateUserRole(req.params.id, req.body.role);
  res.status(200).json(new ApiResponse(200, result, 'User role updated successfully'));
});
