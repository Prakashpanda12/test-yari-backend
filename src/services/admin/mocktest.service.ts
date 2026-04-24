import { MockTest, IMockTest } from '../../models/MockTest.js';
import { Question } from '../../models/Question.js';
import { Exam } from '../../models/Exam.js';
import ApiError from '../../utils/ApiError.js';

interface MockTestQuery {
  page?: number;
  limit?: number;
  examId?: string;
  type?: string;
  status?: string;
  search?: string;
}

export const getMockTests = async (query: MockTestQuery) => {
  const { page = 1, limit = 20, examId, type, status, search } = query;
  const skip = (page - 1) * limit;

  const filter: any = {};
  if (examId) filter.examId = examId;
  if (type) filter.type = type;
  if (status) filter.status = status;
  if (search) {
    filter.title = { $regex: search, $options: 'i' };
  }

  const [tests, total] = await Promise.all([
    MockTest.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('examId', 'name slug')
      .populate('createdBy', 'name email'),
    MockTest.countDocuments(filter),
  ]);

  return {
    tests,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

export const getMockTestById = async (id: string) => {
  const test = await MockTest.findById(id)
    .populate('examId', 'name slug subjects')
    .populate('createdBy', 'name email')
    .populate('sections.questionIds');
  if (!test) throw new ApiError(404, 'Mock test not found');
  return test;
};

export const createMockTest = async (data: Partial<IMockTest>, userId: string) => {
  const exam = await Exam.findById(data.examId);
  if (!exam) throw new ApiError(404, 'Exam not found');

  // Check slug uniqueness
  const existing = await MockTest.findOne({ slug: data.slug });
  if (existing) throw new ApiError(400, 'A mock test with this slug already exists');

  const test = await MockTest.create({ ...data, createdBy: userId });
  return test;
};

export const updateMockTest = async (id: string, data: Partial<IMockTest>) => {
  if (data.slug) {
    const existing = await MockTest.findOne({ slug: data.slug, _id: { $ne: id } });
    if (existing) throw new ApiError(400, 'A mock test with this slug already exists');
  }

  const test = await MockTest.findByIdAndUpdate(id, data, { new: true, runValidators: true });
  if (!test) throw new ApiError(404, 'Mock test not found');
  return test;
};

export const deleteMockTest = async (id: string) => {
  const test = await MockTest.findByIdAndDelete(id);
  if (!test) throw new ApiError(404, 'Mock test not found');
  return test;
};

export const togglePublish = async (id: string) => {
  const test = await MockTest.findById(id);
  if (!test) throw new ApiError(404, 'Mock test not found');

  // Validate test has questions before publishing
  if (!test.isPublished) {
    const totalQuestions = test.sections.reduce(
      (sum, section) => sum + section.questionIds.length,
      0
    );
    if (totalQuestions === 0) {
      throw new ApiError(400, 'Cannot publish a mock test with no questions');
    }
  }

  test.isPublished = !test.isPublished;
  test.status = test.isPublished ? 'published' : 'draft';
  test.publishedAt = test.isPublished ? new Date() : null;
  await test.save();
  return test;
};

/**
 * Auto-fill a mock test with questions based on exam subjects and difficulty
 */
export const autoFillQuestions = async (id: string, options?: { difficulty?: string }) => {
  const test = await MockTest.findById(id).populate('examId');
  if (!test) throw new ApiError(404, 'Mock test not found');

  const exam = await Exam.findById(test.examId);
  if (!exam) throw new ApiError(404, 'Exam not found');

  const difficultyFilter: any = {};
  if (options?.difficulty) {
    difficultyFilter.difficulty = options.difficulty;
  }

  // Fill each section with random published questions
  for (const section of test.sections) {
    const questions = await Question.aggregate([
      {
        $match: {
          examId: exam._id,
          subject: section.name,
          status: 'published',
          ...difficultyFilter,
        },
      },
      { $sample: { size: section.totalQuestions } },
      { $project: { _id: 1 } },
    ]);

    section.questionIds = questions.map((q: any) => q._id);
  }

  await test.save();
  return test;
};
