import { Request, Response } from 'express';
import * as examService from '../../services/admin/exam.service.js';
import catchAsync from '../../utils/catchAsync.js';
import ApiResponse from '../../utils/ApiResponse.js';

export const getExams = catchAsync(async (req: Request, res: Response) => {
  const result = await examService.getExams(req.query as any);
  res.status(200).json(new ApiResponse(200, result, 'Exams fetched successfully'));
});

export const getExamById = catchAsync(async (req: Request, res: Response) => {
  const result = await examService.getExamById(req.params.id);
  res.status(200).json(new ApiResponse(200, result, 'Exam fetched successfully'));
});

export const createExam = catchAsync(async (req: Request, res: Response) => {
  const result = await examService.createExam(req.body, req.user!._id.toString());
  res.status(201).json(new ApiResponse(201, result, 'Exam created successfully'));
});

export const updateExam = catchAsync(async (req: Request, res: Response) => {
  const result = await examService.updateExam(req.params.id, req.body);
  res.status(200).json(new ApiResponse(200, result, 'Exam updated successfully'));
});

export const deleteExam = catchAsync(async (req: Request, res: Response) => {
  await examService.deleteExam(req.params.id);
  res.status(200).json(new ApiResponse(200, null, 'Exam deleted successfully'));
});

export const togglePublish = catchAsync(async (req: Request, res: Response) => {
  const result = await examService.togglePublish(req.params.id);
  res.status(200).json(new ApiResponse(200, result, `Exam ${result.isPublished ? 'published' : 'unpublished'} successfully`));
});
