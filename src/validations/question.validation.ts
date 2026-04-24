import { z } from 'zod';

const optionSchema = z.object({
  text: z.string().min(1, 'Option text is required'),
  isCorrect: z.boolean(),
});

export const createQuestionSchema = z.object({
  body: z.object({
    examId: z.string().min(1, 'Exam ID is required'),
    subject: z.string().min(1),
    topic: z.string().min(1),
    subtopic: z.string().optional().default(''),
    difficulty: z.enum(['easy', 'medium', 'hard']),
    language: z.enum(['en', 'hi']).optional().default('en'),
    stem: z.string().min(5, 'Question must be at least 5 characters'),
    options: z.array(optionSchema).length(4, 'Must have exactly 4 options'),
    explanation: z.string().optional().default(''),
    source: z.enum(['ai-generated', 'manual', 'pyq']).optional().default('manual'),
    aiModel: z.string().nullable().optional(),
    year: z.number().int().nullable().optional(),
    tags: z.array(z.string()).optional().default([]),
    status: z.enum(['draft', 'review', 'approved', 'rejected', 'published']).optional().default('draft'),
  }),
});

export const bulkCreateQuestionsSchema = z.object({
  body: z.object({
    questions: z.array(
      z.object({
        examId: z.string().min(1),
        subject: z.string().min(1),
        topic: z.string().min(1),
        subtopic: z.string().optional().default(''),
        difficulty: z.enum(['easy', 'medium', 'hard']),
        language: z.enum(['en', 'hi']).optional().default('en'),
        stem: z.string().min(5),
        options: z.array(optionSchema).length(4),
        explanation: z.string().optional().default(''),
        source: z.enum(['ai-generated', 'manual', 'pyq']).optional().default('manual'),
        aiModel: z.string().nullable().optional(),
        year: z.number().int().nullable().optional(),
        tags: z.array(z.string()).optional().default([]),
        status: z.enum(['draft', 'review', 'approved', 'rejected', 'published']).optional().default('draft'),
      })
    ).min(1, 'At least one question is required'),
  }),
});

export const updateQuestionSchema = z.object({
  body: z.object({
    subject: z.string().min(1).optional(),
    topic: z.string().min(1).optional(),
    subtopic: z.string().optional(),
    difficulty: z.enum(['easy', 'medium', 'hard']).optional(),
    language: z.enum(['en', 'hi']).optional(),
    stem: z.string().min(5).optional(),
    options: z.array(optionSchema).length(4).optional(),
    explanation: z.string().optional(),
    source: z.enum(['ai-generated', 'manual', 'pyq']).optional(),
    tags: z.array(z.string()).optional(),
  }),
});

export const updateStatusSchema = z.object({
  body: z.object({
    status: z.enum(['draft', 'review', 'approved', 'rejected', 'published']),
  }),
});
