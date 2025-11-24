import { Router } from 'express';
import { ShareController } from '../controllers/share.controller';
import { authenticate, optionalAuth } from '../middlewares/auth.middleware';

const router = Router();

// Get share URLs (public)
router.get('/event/:eventId/urls', ShareController.getShareUrls);

// Get share statistics (public)
router.get('/event/:eventId/stats', ShareController.getShareStats);

// Record a share (requires auth)
router.post('/event/:eventId', authenticate, ShareController.recordShare);

export default router;