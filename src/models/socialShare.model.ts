import { query } from '../config/database';
import { SocialShare, SharePlatform } from '../types/common.types';
import { v4 as uuidv4 } from 'uuid';

export class SocialShareModel {
  static async create(eventId: string, userId: string, platform: SharePlatform): Promise<SocialShare> {
    const id = uuidv4();
    const result = await query(
      `INSERT INTO social_shares (id, event_id, user_id, platform)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [id, eventId, userId, platform]
    );
    return result.rows[0];
  }

  static async findByEvent(eventId: string): Promise<SocialShare[]> {
    const result = await query(
      'SELECT * FROM social_shares WHERE event_id = $1 ORDER BY shared_at DESC',
      [eventId]
    );
    return result.rows;
  }

  static async getShareCountByEvent(eventId: string): Promise<{ platform: SharePlatform; count: number }[]> {
    const result = await query(
      `SELECT platform, COUNT(*) as count
       FROM social_shares
       WHERE event_id = $1
       GROUP BY platform`,
      [eventId]
    );
    return result.rows;
  }

  static async getTotalSharesByEvent(eventId: string): Promise<number> {
    const result = await query(
      'SELECT COUNT(*) FROM social_shares WHERE event_id = $1',
      [eventId]
    );
    return parseInt(result.rows[0].count, 10);
  }

  static async findByUser(userId: string): Promise<any[]> {
    const result = await query(
      `SELECT ss.*, e.title as event_title
       FROM social_shares ss
       JOIN events e ON ss.event_id = e.id
       WHERE ss.user_id = $1
       ORDER BY ss.shared_at DESC`,
      [userId]
    );
    return result.rows;
  }
}