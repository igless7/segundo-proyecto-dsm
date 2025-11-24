import { body } from 'express-validator';

export const createCommentValidator = [
  body('content').trim().isLength({ min: 10, max: 1000 }),
  body('rating').isInt({ min: 1, max: 5 })
];

export const updateCommentValidator = [
  body('content').optional().trim().isLength({ min: 10, max: 1000 }),
  body('rating').optional().isInt({ min: 1, max: 5 })
];