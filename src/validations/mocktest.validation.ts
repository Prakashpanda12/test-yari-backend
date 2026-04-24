import { z } from 'zod';

const sectionSchema = z.object({
  name: z.string().min(1),
  questionIds: z.array(z.string()).optional().default([]),
  totalQuestions: z.number().int().min(0),
  duration: z.number().min(0).default(0),
  marksPerQuestion: z.number().min(0),
  negativeMarking: z.number().min(0).default(0),
});

export const createMockTestSchema = z.object({
  body: z.object({
    examId: z.string().min(1, 'Exam ID is required'),
    title: z.string().min(2).max(300),
    slug: z.string().min(2).max(300).regex(/^[a-z0-9-]+$/, 'Slug must be lowercase alphanumeric with hyphens'),
    description: z.string().optional().default(''),
    type: z.enum(['full', 'sectional', 'topic', 'pyq', 'daily']).optional().default('full'),
    sections: z.array(sectionSchema).optional().default([]),
    totalQuestions: z.number().int().min(1),
    totalMarks: z.number().int().min(1),
    duration: z.number().int().min(1),
    isFree: z.boolean().optional().default(true),
    difficulty: z.enum(['easy', 'medium', 'hard', 'mixed']).optional().default('mixed'),
  }),
});

export const updateMockTestSchema = z.object({
  body: z.object({
    title: z.string().min(2).max(300).optional(),
    slug: z.string().min(2).max(300).regex(/^[a-z0-9-]+$/).optional(),
    description: z.string().optional(),
    type: z.enum(['full', 'sectional', 'topic', 'pyq', 'daily']).optional(),
    sections: z.array(sectionSchema).optional(),
    totalQuestions: z.number().int().min(1).optional(),
    totalMarks: z.number().int().min(1).optional(),
    duration: z.number().int().min(1).optional(),
    isFree: z.boolean().optional(),
    difficulty: z.enum(['easy', 'medium', 'hard', 'mixed']).optional(),
  }),
});
