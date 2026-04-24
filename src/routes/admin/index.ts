import { Router } from 'express';
import { authenticate, authorize } from '../../middlewares/auth.js';
import examRoutes from './exam.routes.js';
import questionRoutes from './question.routes.js';
import mocktestRoutes from './mocktest.routes.js';
import dashboardRoutes from './dashboard.routes.js';

const router = Router();

// All admin routes require authentication + admin role
router.use(authenticate, authorize('admin'));

// Mount sub-routes
router.use('/exams', examRoutes);
router.use('/questions', questionRoutes);
router.use('/mocktests', mocktestRoutes);
router.use('/dashboard', dashboardRoutes);

export default router;
