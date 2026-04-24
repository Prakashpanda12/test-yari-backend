import { User } from '../../models/User.js';
import { Question } from '../../models/Question.js';
import { MockTest } from '../../models/MockTest.js';
import { Exam } from '../../models/Exam.js';
import { TestAttempt } from '../../models/TestAttempt.js';
import ApiError from '../../utils/ApiError.js';

export const getDashboardStats = async () => {
  const [
    totalUsers,
    totalExams,
    totalQuestions,
    totalMockTests,
    totalAttempts,
    publishedQuestions,
    publishedTests,
    activeExams,
  ] = await Promise.all([
    User.countDocuments({ role: 'user' }),
    Exam.countDocuments(),
    Question.countDocuments(),
    MockTest.countDocuments(),
    TestAttempt.countDocuments(),
    Question.countDocuments({ status: 'published' }),
    MockTest.countDocuments({ isPublished: true }),
    Exam.countDocuments({ isPublished: true, status: 'active' }),
  ]);

  // Question stats by source
  const questionsBySource = await Question.aggregate([
    {
      $group: {
        _id: '$source',
        count: { $sum: 1 },
      },
    },
  ]);

  // Recent registrations (last 7 days)
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const recentUsers = await User.countDocuments({
    createdAt: { $gte: sevenDaysAgo },
    role: 'user',
  });

  return {
    totalUsers,
    totalExams,
    totalQuestions,
    totalMockTests,
    totalAttempts,
    publishedQuestions,
    publishedTests,
    activeExams,
    recentUsers,
    questionsBySource: questionsBySource.reduce((acc: any, item: any) => {
      acc[item._id] = item.count;
      return acc;
    }, {}),
  };
};

export const getRecentActivity = async (limit = 10) => {
  // Get recently created questions
  const recentQuestions = await Question.find()
    .sort({ createdAt: -1 })
    .limit(limit)
    .select('stem status source createdAt')
    .populate('createdBy', 'name');

  // Get recently created tests
  const recentTests = await MockTest.find()
    .sort({ createdAt: -1 })
    .limit(limit)
    .select('title status createdAt')
    .populate('createdBy', 'name');

  return { recentQuestions, recentTests };
};

interface UserQuery {
  page?: number;
  limit?: number;
  role?: string;
  search?: string;
  isActive?: string;
}

export const getUsers = async (query: UserQuery) => {
  const { page = 1, limit = 20, role, search, isActive } = query;
  const skip = (page - 1) * limit;

  const filter: any = {};
  if (role) filter.role = role;
  if (isActive !== undefined) filter.isActive = isActive === 'true';
  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
  }

  const [users, total] = await Promise.all([
    User.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .select('-password'),
    User.countDocuments(filter),
  ]);

  return {
    users,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

export const updateUserRole = async (id: string, role: string) => {
  const validRoles = ['user', 'admin', 'reviewer'];
  if (!validRoles.includes(role)) {
    throw new ApiError(400, `Invalid role. Must be one of: ${validRoles.join(', ')}`);
  }

  const user = await User.findByIdAndUpdate(id, { role }, { new: true }).select('-password');
  if (!user) throw new ApiError(404, 'User not found');
  return user;
};
