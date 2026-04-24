import { Request, Response } from 'express';
import * as questionService from '../../services/admin/question.service.js';
import catchAsync from '../../utils/catchAsync.js';
import ApiResponse from '../../utils/ApiResponse.js';

export const getQuestions = catchAsync(async (req: Request, res: Response) => {
  const result = await questionService.getQuestions(req.query as any);
  res.status(200).json(new ApiResponse(200, result, 'Questions fetched successfully'));
});

export const getQuestionById = catchAsync(async (req: Request, res: Response) => {
  const result = await questionService.getQuestionById(req.params.id);
  res.status(200).json(new ApiResponse(200, result, 'Question fetched successfully'));
});

export const createQuestion = catchAsync(async (req: Request, res: Response) => {
  const result = await questionService.createQuestion(req.body, req.user!._id.toString());
  res.status(201).json(new ApiResponse(201, result, 'Question created successfully'));
});

export const bulkCreateQuestions = catchAsync(async (req: Request, res: Response) => {
  const result = await questionService.bulkCreateQuestions(req.body.questions, req.user!._id.toString());
  res.status(201).json(new ApiResponse(201, result, `${result.count} questions created successfully`));
});

export const updateQuestion = catchAsync(async (req: Request, res: Response) => {
  const result = await questionService.updateQuestion(req.params.id, req.body);
  res.status(200).json(new ApiResponse(200, result, 'Question updated successfully'));
});

export const deleteQuestion = catchAsync(async (req: Request, res: Response) => {
  await questionService.deleteQuestion(req.params.id);
  res.status(200).json(new ApiResponse(200, null, 'Question deleted successfully'));
});

export const updateStatus = catchAsync(async (req: Request, res: Response) => {
  const result = await questionService.updateStatus(req.params.id, req.body.status, req.user!._id.toString());
  res.status(200).json(new ApiResponse(200, result, 'Question status updated successfully'));
});

export const getQuestionStats = catchAsync(async (req: Request, res: Response) => {
  const result = await questionService.getQuestionStats(req.query.examId as string);
  res.status(200).json(new ApiResponse(200, result, 'Question stats fetched successfully'));
});
