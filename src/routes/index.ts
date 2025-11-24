import { Router } from 'express';
import authRoutes from './auth.routes';
import eventRoutes from './event.routes';
import commentRoutes from './comment.routes';
import notificationRoutes from './notification.routes';
import userRoutes from './user.routes';
import shareRoutes from './share.routes';

const router = Router();

// Mount routes
router.use('/auth', authRoutes);
router.use('/events', eventRoutes);
router.use('/comments', commentRoutes);
router.use('/notifications', notificationRoutes);
router.use('/users', userRoutes);
router.use('/share', shareRoutes);

// API info
router.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Community Events API',
    version: 'v1',
    endpoints: {
      auth: '/api/v1/auth',
      events: '/api/v1/events',
      comments: '/api/v1/comments',
      notifications: '/api/v1/notifications',
      users: '/api/v1/users'
    },
    documentation: '/api/v1/docs'
  });
});

export default router;