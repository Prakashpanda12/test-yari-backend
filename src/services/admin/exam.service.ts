import { Exam, IExam } from '../../models/Exam.js';
import { Question } from '../../models/Question.js';
import { MockTest } from '../../models/MockTest.js';
import ApiError from '../../utils/ApiError.js';

interface ExamQuery {
  page?: number;
  limit?: number;
  category?: string;
  status?: string;
  search?: string;
  isPublished?: string;
}

export const getExams = async (query: ExamQuery) => {
  const { page = 1, limit = 20, category, status, search, isPublished } = query;
  const skip = (page - 1) * limit;

  const filter: any = {};
  if (category) filter.category = category;
  if (status) filter.status = status;
  if (isPublished !== undefined) filter.isPublished = isPublished === 'true';
  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { organization: { $regex: search, $options: 'i' } },
      { tags: { $in: [new RegExp(search, 'i')] } },
    ];
  }

  const [exams, total] = await Promise.all([
    Exam.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('createdBy', 'name email'),
    Exam.countDocuments(filter),
  ]);

  return {
    exams,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

export const getExamById = async (id: string) => {
  const exam = await Exam.findById(id).populate('createdBy', 'name email');
  if (!exam) throw new ApiError(404, 'Exam not found');

  // Get question count for this exam
  const questionCount = await Question.countDocuments({ examId: id });
  const mockTestCount = await MockTest.countDocuments({ examId: id });

  return {
    ...exam.toObject(),
    questionCount,
    mockTestCount,
  };
};

export const createExam = async (data: Partial<IExam>, userId: string) => {
  // Check slug uniqueness
  const existing = await Exam.findOne({ slug: data.slug });
  if (existing) throw new ApiError(400, 'An exam with this slug already exists');

  const exam = await Exam.create({ ...data, createdBy: userId });
  return exam;
};

export const updateExam = async (id: string, data: Partial<IExam>) => {
  // If slug is being changed, check uniqueness
  if (data.slug) {
    const existing = await Exam.findOne({ slug: data.slug, _id: { $ne: id } });
    if (existing) throw new ApiError(400, 'An exam with this slug already exists');
  }

  const exam = await Exam.findByIdAndUpdate(id, data, { new: true, runValidators: true });
  if (!exam) throw new ApiError(404, 'Exam not found');
  return exam;
};

export const deleteExam = async (id: string) => {
  // Check if questions or tests reference this exam
  const questionCount = await Question.countDocuments({ examId: id });
  if (questionCount > 0) {
    throw new ApiError(400, `Cannot delete exam with ${questionCount} linked questions. Archive it instead.`);
  }

  const exam = await Exam.findByIdAndDelete(id);
  if (!exam) throw new ApiError(404, 'Exam not found');
  return exam;
};

export const togglePublish = async (id: string) => {
  const exam = await Exam.findById(id);
  if (!exam) throw new ApiError(404, 'Exam not found');

  exam.isPublished = !exam.isPublished;
  await exam.save();
  return exam;
};
