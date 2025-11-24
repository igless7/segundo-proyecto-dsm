import { Router } from 'express';
import { EventController } from '../controllers/event.controller';
import { authenticate, optionalAuth, requireOrganizer } from '../middlewares/auth.middleware';
import { validateRequest } from '../middlewares/validate.middleware';
import { createEventValidator, updateEventValidator } from '../utils/validators/event.validator';

const router = Router();

router.get('/', EventController.getEvents);
router.get('/upcoming', EventController.getUpcomingEvents);
router.get('/:id', optionalAuth, EventController.getEventById);
router.get('/:id/participants', EventController.getEventParticipants);
router.get('/:id/stats', EventController.getEventStats);

router.use(authenticate);
router.get('/user/my-events', EventController.getMyEvents);
router.get('/user/history', EventController.getMyEventHistory);
router.post('/:id/register', EventController.registerForEvent);
router.delete('/:id/register', EventController.cancelRegistration);

router.post('/', requireOrganizer, createEventValidator, validateRequest, EventController.createEvent);
router.put('/:id', requireOrganizer, updateEventValidator, validateRequest, EventController.updateEvent);
router.patch('/:id/cancel', requireOrganizer, EventController.cancelEvent);
router.delete('/:id', requireOrganizer, EventController.deleteEvent);

export default router;