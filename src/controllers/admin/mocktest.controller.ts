import { Request, Response } from 'express';
import * as mocktestService from '../../services/admin/mocktest.service.js';
import catchAsync from '../../utils/catchAsync.js';
import ApiResponse from '../../utils/ApiResponse.js';

export const getMockTests = catchAsync(async (req: Request, res: Response) => {
  const result = await mocktestService.getMockTests(req.query as any);
  res.status(200).json(new ApiResponse(200, result, 'Mock tests fetched successfully'));
});

export const getMockTestById = catchAsync(async (req: Request, res: Response) => {
  const result = await mocktestService.getMockTestById(req.params.id);
  res.status(200).json(new ApiResponse(200, result, 'Mock test fetched successfully'));
});

export const createMockTest = catchAsync(async (req: Request, res: Response) => {
  const result = await mocktestService.createMockTest(req.body, req.user!._id.toString());
  res.status(201).json(new ApiResponse(201, result, 'Mock test created successfully'));
});

export const updateMockTest = catchAsync(async (req: Request, res: Response) => {
  const result = await mocktestService.updateMockTest(req.params.id, req.body);
  res.status(200).json(new ApiResponse(200, result, 'Mock test updated successfully'));
});

export const deleteMockTest = catchAsync(async (req: Request, res: Response) => {
  await mocktestService.deleteMockTest(req.params.id);
  res.status(200).json(new ApiResponse(200, null, 'Mock test deleted successfully'));
});

export const togglePublish = catchAsync(async (req: Request, res: Response) => {
  const result = await mocktestService.togglePublish(req.params.id);
  res.status(200).json(new ApiResponse(200, result, `Mock test ${result.isPublished ? 'published' : 'unpublished'} successfully`));
});

export const autoFillQuestions = catchAsync(async (req: Request, res: Response) => {
  const result = await mocktestService.autoFillQuestions(req.params.id, req.body);
  res.status(200).json(new ApiResponse(200, result, 'Mock test auto-filled with questions'));
});
