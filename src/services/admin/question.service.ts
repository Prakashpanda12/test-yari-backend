import { Question, IQuestion } from '../../models/Question.js';
import { Exam } from '../../models/Exam.js';
import ApiError from '../../utils/ApiError.js';

interface QuestionQuery {
  page?: number;
  limit?: number;
  examId?: string;
  subject?: string;
  topic?: string;
  difficulty?: string;
  status?: string;
  source?: string;
  search?: string;
}

export const getQuestions = async (query: QuestionQuery) => {
  const { page = 1, limit = 20, examId, subject, topic, difficulty, status, source, search } = query;
  const skip = (page - 1) * limit;

  const filter: any = {};
  if (examId) filter.examId = examId;
  if (subject) filter.subject = subject;
  if (topic) filter.topic = topic;
  if (difficulty) filter.difficulty = difficulty;
  if (status) filter.status = status;
  if (source) filter.source = source;
  if (search) {
    filter.stem = { $regex: search, $options: 'i' };
  }

  const [questions, total] = await Promise.all([
    Question.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('examId', 'name slug')
      .populate('createdBy', 'name email'),
    Question.countDocuments(filter),
  ]);

  return {
    questions,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

export const getQuestionById = async (id: string) => {
  const question = await Question.findById(id)
    .populate('examId', 'name slug subjects')
    .populate('createdBy', 'name email')
    .populate('reviewedBy', 'name email');
  if (!question) throw new ApiError(404, 'Question not found');
  return question;
};

export const createQuestion = async (data: Partial<IQuestion>, userId: string) => {
  // Validate exam exists
  const exam = await Exam.findById(data.examId);
  if (!exam) throw new ApiError(404, 'Exam not found');

  // Validate exactly one correct option
  const correctOptions = data.options?.filter(o => o.isCorrect) || [];
  if (correctOptions.length !== 1) {
    throw new ApiError(400, 'Question must have exactly one correct option');
  }

  const question = await Question.create({ ...data, createdBy: userId });
  return question;
};

export const bulkCreateQuestions = async (questions: Partial<IQuestion>[], userId: string) => {
  // Validate all questions
  for (const q of questions) {
    const correctOptions = q.options?.filter(o => o.isCorrect) || [];
    if (correctOptions.length !== 1) {
      throw new ApiError(400, `Question "${q.stem?.substring(0, 50)}..." must have exactly one correct option`);
    }
  }

  const docs = questions.map(q => ({ ...q, createdBy: userId }));
  const created = await Question.insertMany(docs);
  return { count: created.length, questions: created };
};

export const updateQuestion = async (id: string, data: Partial<IQuestion>) => {
  if (data.options) {
    const correctOptions = data.options.filter(o => o.isCorrect);
    if (correctOptions.length !== 1) {
      throw new ApiError(400, 'Question must have exactly one correct option');
    }
  }

  const question = await Question.findByIdAndUpdate(id, data, { new: true, runValidators: true });
  if (!question) throw new ApiError(404, 'Question not found');
  return question;
};

export const deleteQuestion = async (id: string) => {
  const question = await Question.findByIdAndDelete(id);
  if (!question) throw new ApiError(404, 'Question not found');
  return question;
};

export const updateStatus = async (id: string, status: string, reviewerId: string) => {
  const validStatuses = ['draft', 'review', 'approved', 'rejected', 'published'];
  if (!validStatuses.includes(status)) {
    throw new ApiError(400, `Invalid status. Must be one of: ${validStatuses.join(', ')}`);
  }

  const updateData: any = { status };
  if (['approved', 'rejected'].includes(status)) {
    updateData.reviewedBy = reviewerId;
  }

  const question = await Question.findByIdAndUpdate(id, updateData, { new: true });
  if (!question) throw new ApiError(404, 'Question not found');
  return question;
};

export const getQuestionStats = async (examId?: string) => {
  const match: any = {};
  if (examId) match.examId = examId;

  const stats = await Question.aggregate([
    { $match: match },
    {
      $group: {
        _id: null,
        total: { $sum: 1 },
        published: { $sum: { $cond: [{ $eq: ['$status', 'published'] }, 1, 0] } },
        draft: { $sum: { $cond: [{ $eq: ['$status', 'draft'] }, 1, 0] } },
        review: { $sum: { $cond: [{ $eq: ['$status', 'review'] }, 1, 0] } },
        approved: { $sum: { $cond: [{ $eq: ['$status', 'approved'] }, 1, 0] } },
        rejected: { $sum: { $cond: [{ $eq: ['$status', 'rejected'] }, 1, 0] } },
        aiGenerated: { $sum: { $cond: [{ $eq: ['$source', 'ai-generated'] }, 1, 0] } },
        manual: { $sum: { $cond: [{ $eq: ['$source', 'manual'] }, 1, 0] } },
        pyq: { $sum: { $cond: [{ $eq: ['$source', 'pyq'] }, 1, 0] } },
        easy: { $sum: { $cond: [{ $eq: ['$difficulty', 'easy'] }, 1, 0] } },
        medium: { $sum: { $cond: [{ $eq: ['$difficulty', 'medium'] }, 1, 0] } },
        hard: { $sum: { $cond: [{ $eq: ['$difficulty', 'hard'] }, 1, 0] } },
      },
    },
  ]);

  return stats[0] || {
    total: 0, published: 0, draft: 0, review: 0, approved: 0, rejected: 0,
    aiGenerated: 0, manual: 0, pyq: 0, easy: 0, medium: 0, hard: 0,
  };
};
