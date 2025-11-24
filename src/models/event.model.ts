import { query } from '../config/database';
import { Event, EventWithDetails, CreateEventDTO, UpdateEventDTO, EventFilters } from '../types/event.types';
import { PaginatedResult, PaginationMeta } from '../types/common.types';
import { v4 as uuidv4 } from 'uuid';

export class EventModel {
  static async findById(id: string): Promise<Event | null> {
    const result = await query('SELECT * FROM events WHERE id = $1', [id]);
    return result.rows[0] || null;
  }

  static async findByIdWithDetails(id: string, userId?: string): Promise<EventWithDetails | null> {
    const result = await query(
      `SELECT e.*, u.full_name as organizer_name, u.avatar_url as organizer_avatar,
        (SELECT COUNT(*) FROM event_participants WHERE event_id = e.id AND status = 'confirmed') as participants_count,
        (SELECT AVG(rating) FROM comments WHERE event_id = e.id) as average_rating,
        (SELECT COUNT(*) FROM comments WHERE event_id = e.id) as comments_count
        ${userId ? `, EXISTS(SELECT 1 FROM event_participants WHERE event_id = e.id AND user_id = $2) as is_user_registered` : ''}
       FROM events e
       JOIN users u ON e.organizer_id = u.id
       WHERE e.id = $1`,
      userId ? [id, userId] : [id]
    );
    return result.rows[0] || null;
  }

  static async findAll(filters: EventFilters): Promise<PaginatedResult<EventWithDetails>> {
    const { category, status, startDate, endDate, search, organizerId, page = 1, limit = 10 } = filters;
    const conditions: string[] = [];
    const values: any[] = [];
    let paramCount = 1;

    if (category) {
      conditions.push(`e.category = $${paramCount++}`);
      values.push(category);
    }
    if (status) {
      conditions.push(`e.status = $${paramCount++}`);
      values.push(status);
    }
    if (startDate) {
      conditions.push(`e.event_date >= $${paramCount++}`);
      values.push(startDate);
    }
    if (endDate) {
      conditions.push(`e.event_date <= $${paramCount++}`);
      values.push(endDate);
    }
    if (search) {
      conditions.push(`(e.title ILIKE $${paramCount} OR e.description ILIKE $${paramCount})`);
      values.push(`%${search}%`);
      paramCount++;
    }
    if (organizerId) {
      conditions.push(`e.organizer_id = $${paramCount++}`);
      values.push(organizerId);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const offset = (page - 1) * limit;

    const countResult = await query(`SELECT COUNT(*) FROM events e ${whereClause}`, values);
    const totalItems = parseInt(countResult.rows[0].count, 10);

    values.push(limit, offset);
    const result = await query(
      `SELECT e.*, u.full_name as organizer_name, u.avatar_url as organizer_avatar,
        (SELECT COUNT(*) FROM event_participants WHERE event_id = e.id AND status = 'confirmed') as participants_count,
        (SELECT AVG(rating) FROM comments WHERE event_id = e.id) as average_rating,
        (SELECT COUNT(*) FROM comments WHERE event_id = e.id) as comments_count
       FROM events e
       JOIN users u ON e.organizer_id = u.id
       ${whereClause}
       ORDER BY e.event_date ASC
       LIMIT $${paramCount++} OFFSET $${paramCount}`,
      values
    );

    const totalPages = Math.ceil(totalItems / limit);
    const meta: PaginationMeta = {
      currentPage: page,
      totalPages,
      totalItems,
      itemsPerPage: limit,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1
    };

    return { data: result.rows, meta };
  }

  static async create(organizerId: string, data: CreateEventDTO): Promise<Event> {
    const id = uuidv4();
    const result = await query(
      `INSERT INTO events (id, organizer_id, title, description, event_date, start_time, end_time, 
        location_name, latitude, longitude, category, image_url, max_participants, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, 'published')
       RETURNING *`,
      [id, organizerId, data.title, data.description, data.event_date, data.start_time, data.end_time,
       data.location_name, data.latitude, data.longitude, data.category, data.image_url, data.max_participants]
    );
    return result.rows[0];
  }

  static async update(id: string, data: UpdateEventDTO): Promise<Event | null> {
    const fields: string[] = [];
    const values: any[] = [];
    let paramCount = 1;

    Object.entries(data).forEach(([key, value]) => {
      if (value !== undefined) {
        fields.push(`${key} = $${paramCount++}`);
        values.push(value);
      }
    });

    if (fields.length === 0) return this.findById(id);
    fields.push(`updated_at = NOW()`);
    values.push(id);

    const result = await query(
      `UPDATE events SET ${fields.join(', ')} WHERE id = $${paramCount} RETURNING *`,
      values
    );
    return result.rows[0] || null;
  }

  static async delete(id: string): Promise<boolean> {
    const result = await query('DELETE FROM events WHERE id = $1', [id]);
    return (result.rowCount ?? 0) > 0;
  }

  static async getUpcoming(limit: number = 5): Promise<EventWithDetails[]> {
    const result = await query(
      `SELECT e.*, u.full_name as organizer_name,
        (SELECT COUNT(*) FROM event_participants WHERE event_id = e.id AND status = 'confirmed') as participants_count
       FROM events e
       JOIN users u ON e.organizer_id = u.id
       WHERE e.event_date >= NOW() AND e.status = 'published'
       ORDER BY e.event_date ASC
       LIMIT $1`,
      [limit]
    );
    return result.rows;
  }
}