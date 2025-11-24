import { Request, Response } from 'express';
import { ShareService } from '../services/share.service';
import { asyncHandler } from '../middlewares/error.middleware';
import { AuthRequest } from '../types/common.types';
import { SharePlatform } from '../types/common.types';

export class ShareController {
  static getShareUrls = asyncHandler(async (req: Request, res: Response) => {
    const { eventId } = req.params;

    const urls = await ShareService.getShareUrlsForEvent(eventId);

    res.status(200).json({
      success: true,
      data: urls
    });
  });

  static recordShare = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { eventId } = req.params;
    const { platform } = req.body;

    const validPlatforms: SharePlatform[] = ['facebook', 'twitter', 'whatsapp', 'email'];
    if (!validPlatforms.includes(platform)) {
      res.status(400).json({
        success: false,
        message: 'Invalid platform. Must be: facebook, twitter, whatsapp, or email'
      });
      return;
    }

    const share = await ShareService.recordShare(eventId, req.user!.id, platform);

    res.status(201).json({
      success: true,
      message: 'Share recorded',
      data: share
    });
  });

  static getShareStats = asyncHandler(async (req: Request, res: Response) => {
    const { eventId } = req.params;

    const stats = await ShareService.getEventShareStats(eventId);

    res.status(200).json({
      success: true,
      data: stats
    });
  });
}