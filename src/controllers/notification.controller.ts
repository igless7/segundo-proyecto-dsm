import { Response } from 'express';
import { NotificationService } from '../services/notification.service';
import { asyncHandler } from '../middlewares/error.middleware';
import { AuthRequest } from '../types/common.types';

export class NotificationController {
  static getNotifications = asyncHandler(async (req: AuthRequest, res: Response) => {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const unreadOnly = req.query.unreadOnly === 'true';

    const result = await NotificationService.getUserNotifications(req.user!.id, unreadOnly, page, limit);

    res.status(200).json({
      success: true,
      data: result.notifications,
      meta: { total: result.total, unreadCount: result.unreadCount, page, limit }
    });
  });

  static markAsRead = asyncHandler(async (req: AuthRequest, res: Response) => {
    await NotificationService.markAsRead(req.params.id, req.user!.id);
    res.status(200).json({ success: true, message: 'Notification marked as read' });
  });

  static markAllAsRead = asyncHandler(async (req: AuthRequest, res: Response) => {
    const count = await NotificationService.markAllAsRead(req.user!.id);
    res.status(200).json({ success: true, message: `${count} notifications marked as read` });
  });

  static deleteNotification = asyncHandler(async (req: AuthRequest, res: Response) => {
    await NotificationService.deleteNotification(req.params.id, req.user!.id);
    res.status(200).json({ success: true, message: 'Notification deleted' });
  });
}