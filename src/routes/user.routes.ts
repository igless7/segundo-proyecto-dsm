import { Router } from 'express';
import { UserController } from '../controllers/user.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { uploadMiddleware } from '../middlewares/upload.middleware';
import { validateRequest } from '../middlewares/validate.middleware';
import { updateProfileValidator, changePasswordValidator } from '../utils/validators/user.validator';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Profile routes
router.get('/profile', UserController.getProfile);
router.put('/profile', updateProfileValidator, validateRequest, UserController.updateProfile);
router.post('/profile/avatar', uploadMiddleware.single('avatar'), UserController.uploadAvatar);

// Password
router.put('/password', changePasswordValidator, validateRequest, UserController.changePassword);

// Become organizer
router.post('/become-organizer', UserController.becomeOrganizer);

// Statistics
router.get('/stats', UserController.getStats);

// User's events
router.get('/events', UserController.getMyEvents);
router.get('/events/organized', UserController.getMyOrganizedEvents);

// User's comments
router.get('/comments', UserController.getMyComments);

// Deactivate account
router.delete('/account', UserController.deactivateAccount);

export default router;