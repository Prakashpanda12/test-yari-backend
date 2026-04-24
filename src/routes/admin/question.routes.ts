import { Router } from 'express';
import * as questionController from '../../controllers/admin/question.controller.js';
import validate from '../../middlewares/validate.js';
import {
  createQuestionSchema,
  bulkCreateQuestionsSchema,
  updateQuestionSchema,
  updateStatusSchema,
} from '../../validations/question.validation.js';

const router = Router();

router.get('/stats', questionController.getQuestionStats);
router.get('/', questionController.getQuestions);
router.get('/:id', questionController.getQuestionById);
router.post('/', validate(createQuestionSchema), questionController.createQuestion);
router.post('/bulk', validate(bulkCreateQuestionsSchema), questionController.bulkCreateQuestions);
router.put('/:id', validate(updateQuestionSchema), questionController.updateQuestion);
router.delete('/:id', questionController.deleteQuestion);
router.patch('/:id/status', validate(updateStatusSchema), questionController.updateStatus);

export default router;
