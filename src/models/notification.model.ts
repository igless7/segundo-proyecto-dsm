import { query } from '../config/database';
import { Notification, NotificationType } from '../types/common.types';
import { v4 as uuidv4 } from 'uuid';

export interface CreateNotificationDTO {
  userId: string;
  eventId?: string;
  type: NotificationType;
  title: string;
  message: string;
}

export class NotificationModel {
  static async findById(id: string): Promise<Notification | null> {
    const result = await query('SELECT * FROM notifications WHERE id = $1', [id]);
    return result.rows[0] || null;
  }

  static async findByUser(
    userId: string, 
    unreadOnly: boolean = false,
    page: number = 1,
    limit: number = 20
  ): Promise<{ notifications: Notification[]; total: number; unreadCount: number }> {
    const offset = (page - 1) * limit;

    let countSql = 'SELECT COUNT(*) FROM notifications WHERE user_id = $1';
    if (unreadOnly) countSql += ' AND is_read = false';
    
    const countResult = await query(countSql, [userId]);
    const total = parseInt(countResult.rows[0].count, 10);

    const unreadResult = await query(
      'SELECT COUNT(*) FROM notifications WHERE user_id = $1 AND is_read = false',
      [userId]
    );
    const unreadCount = parseInt(unreadResult.rows[0].count, 10);

    let sql = `
      SELECT n.*, e.title as event_title
      FROM notifications n
      LEFT JOIN events e ON n.event_id = e.id
      WHERE n.user_id = $1
    `;
    if (unreadOnly) sql += ' AND n.is_read = false';
    sql += ' ORDER BY n.created_at DESC LIMIT $2 OFFSET $3';

    const result = await query(sql, [userId, limit, offset]);

    return { notifications: result.rows, total, unreadCount };
  }

  static async create(data: CreateNotificationDTO): Promise<Notification> {
    const id = uuidv4();
    const result = await query(
      `INSERT INTO notifications (id, user_id, event_id, type, title, message)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [id, data.userId, data.eventId || null, data.type, data.title, data.message]
    );
    return result.rows[0];
  }

  static async createBulk(notifications: CreateNotificationDTO[]): Promise<number> {
    if (notifications.length === 0) return 0;

    const values: any[] = [];
    const placeholders: string[] = [];
    let paramCount = 1;

    notifications.forEach((n) => {
      const id = uuidv4();
      placeholders.push(`($${paramCount++}, $${paramCount++}, $${paramCount++}, $${paramCount++}, $${paramCount++}, $${paramCount++})`);
      values.push(id, n.userId, n.eventId || null, n.type, n.title, n.message);
    });

    const result = await query(
      `INSERT INTO notifications (id, user_id, event_id, type, title, message)
       VALUES ${placeholders.join(', ')}`,
      values
    );
    return result.rowCount ?? 0;
  }

  static async markAsRead(id: string, userId: string): Promise<boolean> {
    const result = await query(
      'UPDATE notifications SET is_read = true WHERE id = $1 AND user_id = $2',
      [id, userId]
    );
    return (result.rowCount ?? 0) > 0;
  }

  static async markAllAsRead(userId: string): Promise<number> {
    const result = await query(
      'UPDATE notifications SET is_read = true WHERE user_id = $1 AND is_read = false',
      [userId]
    );
    return result.rowCount ?? 0;
  }

  static async delete(id: string, userId: string): Promise<boolean> {
    const result = await query(
      'DELETE FROM notifications WHERE id = $1 AND user_id = $2',
      [id, userId]
    );
    return (result.rowCount ?? 0) > 0;
  }

  static async deleteOld(daysOld: number = 30): Promise<number> {
    const result = await query(
      `DELETE FROM notifications 
       WHERE created_at < NOW() - INTERVAL '${daysOld} days' AND is_read = true`
    );
    return result.rowCount ?? 0;
  }
}