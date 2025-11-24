import { Router } from 'express';
import { CommentController } from '../controllers/comment.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { validateRequest } from '../middlewares/validate.middleware';
import { createCommentValidator, updateCommentValidator } from '../utils/validators/comment.validator';

const router = Router();

router.get('/event/:eventId', CommentController.getEventComments);

router.use(authenticate);
router.post('/event/:eventId', createCommentValidator, validateRequest, CommentController.createComment);
router.get('/my-comments', CommentController.getUserComments);
router.put('/:id', updateCommentValidator, validateRequest, CommentController.updateComment);
router.delete('/:id', CommentController.deleteComment);

export default router;