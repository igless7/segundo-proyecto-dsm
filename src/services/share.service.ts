import { SocialShareModel } from '../models/socialShare.model';
import { EventModel } from '../models/event.model';
import { SharePlatform, SocialShare } from '../types/common.types';
import { environment } from '../config/environment';

export interface ShareUrls {
  facebook: string;
  twitter: string;
  whatsapp: string;
  email: string;
}

export class ShareService {
  static async recordShare(
    eventId: string, 
    userId: string, 
    platform: SharePlatform
  ): Promise<SocialShare> {
    const event = await EventModel.findById(eventId);
    if (!event) {
      throw new Error('Event not found');
    }

    return SocialShareModel.create(eventId, userId, platform);
  }

  static async getEventShareStats(eventId: string): Promise<{
    total: number;
    byPlatform: { platform: SharePlatform; count: number }[];
  }> {
    const total = await SocialShareModel.getTotalSharesByEvent(eventId);
    const byPlatform = await SocialShareModel.getShareCountByEvent(eventId);

    return { total, byPlatform };
  }

  static generateShareUrls(
    eventId: string,
    eventTitle: string,
    eventDescription: string
  ): ShareUrls {
    const eventUrl = `${environment.frontendUrl}/events/${eventId}`;
    const encodedTitle = encodeURIComponent(eventTitle);
    const encodedDescription = encodeURIComponent(eventDescription.substring(0, 200));
    const encodedUrl = encodeURIComponent(eventUrl);

    return {
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
      twitter: `https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`,
      whatsapp: `https://wa.me/?text=${encodedTitle}%20${encodedUrl}`,
      email: `mailto:?subject=${encodedTitle}&body=${encodedDescription}%0A%0A${encodedUrl}`
    };
  }

  static async getShareUrlsForEvent(eventId: string): Promise<ShareUrls> {
    const event = await EventModel.findById(eventId);
    if (!event) {
      throw new Error('Event not found');
    }

    return this.generateShareUrls(eventId, event.title, event.description);
  }
}