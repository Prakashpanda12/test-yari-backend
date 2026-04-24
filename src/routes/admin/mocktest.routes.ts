import { Router } from 'express';
import * as mocktestController from '../../controllers/admin/mocktest.controller.js';
import validate from '../../middlewares/validate.js';
import { createMockTestSchema, updateMockTestSchema } from '../../validations/mocktest.validation.js';

const router = Router();

router.get('/', mocktestController.getMockTests);
router.get('/:id', mocktestController.getMockTestById);
router.post('/', validate(createMockTestSchema), mocktestController.createMockTest);
router.put('/:id', validate(updateMockTestSchema), mocktestController.updateMockTest);
router.delete('/:id', mocktestController.deleteMockTest);
router.patch('/:id/publish', mocktestController.togglePublish);
router.post('/:id/auto-fill', mocktestController.autoFillQuestions);

export default router;
