import { Router } from 'express';
import * as dashboardController from '../../controllers/admin/dashboard.controller.js';

const router = Router();

router.get('/stats', dashboardController.getDashboardStats);
router.get('/recent-activity', dashboardController.getRecentActivity);
router.get('/users', dashboardController.getUsers);
router.patch('/users/:id/role', dashboardController.updateUserRole);

export default router;
