import { z } from 'zod';

const examSubjectSchema = z.object({
  name: z.string().min(1, 'Subject name is required'),
  slug: z.string().min(1, 'Subject slug is required'),
  totalQuestions: z.number().int().min(1),
  marksPerQuestion: z.number().min(0),
  negativeMarking: z.number().min(0).default(0),
  duration: z.number().min(0).default(0),
});

export const createExamSchema = z.object({
  body: z.object({
    name: z.string().min(2).max(200),
    slug: z.string().min(2).max(200).regex(/^[a-z0-9-]+$/, 'Slug must be lowercase alphanumeric with hyphens'),
    category: z.enum(['central', 'state']),
    state: z.string().nullable().optional(),
    organization: z.string().min(1).max(200),
    description: z.string().optional().default(''),
    subjects: z.array(examSubjectSchema).optional().default([]),
    totalDuration: z.number().int().min(1),
    totalQuestions: z.number().int().min(1),
    totalMarks: z.number().int().min(1),
    negativeMarking: z.number().min(0).default(0),
    examDate: z.string().datetime().nullable().optional(),
    notificationDate: z.string().datetime().nullable().optional(),
    status: z.enum(['active', 'upcoming', 'archived']).optional().default('active'),
    icon: z.string().optional().default(''),
    tags: z.array(z.string()).optional().default([]),
  }),
});

export const updateExamSchema = z.object({
  body: z.object({
    name: z.string().min(2).max(200).optional(),
    slug: z.string().min(2).max(200).regex(/^[a-z0-9-]+$/).optional(),
    category: z.enum(['central', 'state']).optional(),
    state: z.string().nullable().optional(),
    organization: z.string().min(1).max(200).optional(),
    description: z.string().optional(),
    subjects: z.array(examSubjectSchema).optional(),
    totalDuration: z.number().int().min(1).optional(),
    totalQuestions: z.number().int().min(1).optional(),
    totalMarks: z.number().int().min(1).optional(),
    negativeMarking: z.number().min(0).optional(),
    examDate: z.string().datetime().nullable().optional(),
    notificationDate: z.string().datetime().nullable().optional(),
    status: z.enum(['active', 'upcoming', 'archived']).optional(),
    icon: z.string().optional(),
    tags: z.array(z.string()).optional(),
  }),
});
