import { Router } from 'express';
import * as examController from '../../controllers/admin/exam.controller.js';
import validate from '../../middlewares/validate.js';
import { createExamSchema, updateExamSchema } from '../../validations/exam.validation.js';

const router = Router();

router.get('/', examController.getExams);
router.get('/:id', examController.getExamById);
router.post('/', validate(createExamSchema), examController.createExam);
router.put('/:id', validate(updateExamSchema), examController.updateExam);
router.delete('/:id', examController.deleteExam);
router.patch('/:id/publish', examController.togglePublish);

export default router;
