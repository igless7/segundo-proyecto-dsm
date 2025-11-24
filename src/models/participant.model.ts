import { query } from '../config/database';
import { EventParticipant, ParticipantStatus } from '../types/event.types';
import { v4 as uuidv4 } from 'uuid';

export class ParticipantModel {
  static async findByEventAndUser(eventId: string, userId: string): Promise<EventParticipant | null> {
    const result = await query(
      'SELECT * FROM event_participants WHERE event_id = $1 AND user_id = $2',
      [eventId, userId]
    );
    return result.rows[0] || null;
  }

  static async findByEvent(eventId: string, status?: ParticipantStatus): Promise<EventParticipant[]> {
    let sql = `
      SELECT ep.*, u.full_name, u.email, u.avatar_url
      FROM event_participants ep
      JOIN users u ON ep.user_id = u.id
      WHERE ep.event_id = $1
    `;
    const params: any[] = [eventId];
    
    if (status) {
      sql += ' AND ep.status = $2';
      params.push(status);
    }
    
    sql += ' ORDER BY ep.registered_at DESC';
    
    const result = await query(sql, params);
    return result.rows;
  }

  static async findByUser(userId: string, status?: ParticipantStatus): Promise<any[]> {
    let sql = `
      SELECT ep.*, e.title, e.event_date, e.start_time, e.location_name, e.image_url, e.status as event_status
      FROM event_participants ep
      JOIN events e ON ep.event_id = e.id
      WHERE ep.user_id = $1
    `;
    const params: any[] = [userId];
    
    if (status) {
      sql += ' AND ep.status = $2';
      params.push(status);
    }
    
    sql += ' ORDER BY e.event_date DESC';
    
    const result = await query(sql, params);
    return result.rows;
  }

  static async register(eventId: string, userId: string): Promise<EventParticipant> {
    // Check if already registered
    const existing = await this.findByEventAndUser(eventId, userId);
    if (existing) {
      // Reactivate if cancelled
      if (existing.status === 'cancelled') {
        const result = await query(
          `UPDATE event_participants 
           SET status = 'confirmed', updated_at = NOW() 
           WHERE id = $1 RETURNING *`,
          [existing.id]
        );
        return result.rows[0];
      }
      return existing;
    }

    const id = uuidv4();
    const result = await query(
      `INSERT INTO event_participants (id, event_id, user_id, status)
       VALUES ($1, $2, $3, 'confirmed')
       RETURNING *`,
      [id, eventId, userId]
    );
    return result.rows[0];
  }

  static async updateStatus(eventId: string, userId: string, status: ParticipantStatus): Promise<EventParticipant | null> {
    const result = await query(
      `UPDATE event_participants 
       SET status = $1, updated_at = NOW() 
       WHERE event_id = $2 AND user_id = $3 
       RETURNING *`,
      [status, eventId, userId]
    );
    return result.rows[0] || null;
  }

  static async cancel(eventId: string, userId: string): Promise<boolean> {
    const result = await query(
      `UPDATE event_participants 
       SET status = 'cancelled', updated_at = NOW() 
       WHERE event_id = $1 AND user_id = $2`,
      [eventId, userId]
    );
    return (result.rowCount ?? 0) > 0;
  }

  static async countByEvent(eventId: string, status: ParticipantStatus = 'confirmed'): Promise<number> {
    const result = await query(
      'SELECT COUNT(*) FROM event_participants WHERE event_id = $1 AND status = $2',
      [eventId, status]
    );
    return parseInt(result.rows[0].count, 10);
  }

  static async getUserEventHistory(userId: string): Promise<any[]> {
    const result = await query(
      `SELECT e.*, ep.status as participation_status, ep.registered_at,
        (SELECT AVG(rating) FROM comments WHERE event_id = e.id) as average_rating
       FROM event_participants ep
       JOIN events e ON ep.event_id = e.id
       WHERE ep.user_id = $1 AND e.event_date < NOW()
       ORDER BY e.event_date DESC`,
      [userId]
    );
    return result.rows;
  }
}