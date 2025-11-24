import { body } from 'express-validator';

const categories = ['community', 'sports', 'culture', 'education', 'charity', 'social', 'health', 'environment', 'other'];

export const createEventValidator = [
  body('title').trim().isLength({ min: 5, max: 200 }),
  body('description').trim().isLength({ min: 20, max: 5000 }),
  body('event_date').isISO8601().custom((value) => {
    if (new Date(value) <= new Date()) throw new Error('Event date must be in the future');
    return true;
  }),
  body('start_time').matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/),
  body('end_time').matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/),
  body('location_name').trim().isLength({ min: 5, max: 300 }),
  body('category').isIn(categories)
];

export const updateEventValidator = [
  body('title').optional().trim().isLength({ min: 5, max: 200 }),
  body('description').optional().trim().isLength({ min: 20, max: 5000 }),
  body('status').optional().isIn(['draft', 'published', 'cancelled', 'completed'])
];