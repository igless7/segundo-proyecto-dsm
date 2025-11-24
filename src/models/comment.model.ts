import { query } from '../config/database';
import { Comment, CommentWithUser, CreateCommentDTO } from '../types/common.types';
import { v4 as uuidv4 } from 'uuid';

export class CommentModel {
  static async findById(id: string): Promise<Comment | null> {
    const result = await query('SELECT * FROM comments WHERE id = $1', [id]);
    return result.rows[0] || null;
  }

  static async findByIdWithUser(id: string): Promise<CommentWithUser | null> {
    const result = await query( 
      `SELECT c.*, u.full_name as user_name, u.avatar_url as user_avatar
       FROM comments c
       JOIN users u ON c.user_id = u.id
       WHERE c.id = $1`,
      [id]
    );
    return result.rows[0] || null;
  }

  static async findByEvent(eventId: string, page: number = 1, limit: number = 10): Promise<{ comments: CommentWithUser[]; total: number }> {
    const offset = (page - 1) * limit;

    const countResult = await query(
      'SELECT COUNT(*) FROM comments WHERE event_id = $1',
      [eventId]
    );
    const total = parseInt(countResult.rows[0].count, 10);

    const result = await query(
      `SELECT c.*, u.full_name as user_name, u.avatar_url as user_avatar
       FROM comments c
       JOIN users u ON c.user_id = u.id
       WHERE c.event_id = $1
       ORDER BY c.created_at DESC
       LIMIT $2 OFFSET $3`,
      [eventId, limit, offset]
    );

    return { comments: result.rows, total };
  }

  static async findByUser(userId: string): Promise<CommentWithUser[]> {
    const result = await query(
      `SELECT c.*, e.title as event_title
       FROM comments c
       JOIN events e ON c.event_id = e.id
       WHERE c.user_id = $1
       ORDER BY c.created_at DESC`,
      [userId]
    );
    return result.rows;
  }

  static async create(eventId: string, userId: string, data: CreateCommentDTO): Promise<Comment> {
    const id = uuidv4();
    const result = await query(
      `INSERT INTO comments (id, event_id, user_id, content, rating)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [id, eventId, userId, data.content, data.rating]
    );
    return result.rows[0];
  }

  static async update(id: string, data: Partial<CreateCommentDTO>): Promise<Comment | null> {
    const fields: string[] = [];
    const values: any[] = [];
    let paramCount = 1;

    if (data.content !== undefined) {
      fields.push(`content = $${paramCount++}`);
      values.push(data.content);
    }
    if (data.rating !== undefined) {
      fields.push(`rating = $${paramCount++}`);
      values.push(data.rating);
    }

    if (fields.length === 0) return this.findById(id);

    fields.push(`updated_at = NOW()`);
    values.push(id);

    const result = await query(
      `UPDATE comments SET ${fields.join(', ')} WHERE id = $${paramCount} RETURNING *`,
      values
    );
    return result.rows[0] || null;
  }

  static async delete(id: string): Promise<boolean> {
    const result = await query('DELETE FROM comments WHERE id = $1', [id]);
    return (result.rowCount ?? 0) > 0;
  }

  static async getAverageRating(eventId: string): Promise<number> {
    const result = await query(
      'SELECT COALESCE(AVG(rating), 0) as average FROM comments WHERE event_id = $1',
      [eventId]
    );
    return parseFloat(result.rows[0].average);
  }

  static async hasUserCommented(eventId: string, userId: string): Promise<boolean> {
    const result = await query(
      'SELECT EXISTS(SELECT 1 FROM comments WHERE event_id = $1 AND user_id = $2) as exists',
      [eventId, userId]
    );
    return result.rows[0].exists;
  }
}