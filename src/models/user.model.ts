import { query } from '../config/database';
import { User, CreateUserDTO, UpdateUserDTO, AuthProvider } from '../types/user.types';
import { v4 as uuidv4 } from 'uuid';

export class UserModel {
  static async findById(id: string): Promise<User | null> {
    const result = await query(
      'SELECT * FROM users WHERE id = $1 AND is_active = true',
      [id]
    );
    return result.rows[0] || null;
  }

  static async findByEmail(email: string): Promise<User | null> {
    const result = await query(
      'SELECT * FROM users WHERE email = $1',
      [email.toLowerCase()]
    );
    return result.rows[0] || null;
  }

  static async findByProviderId(provider: AuthProvider, providerId: string): Promise<User | null> {
    const result = await query(
      'SELECT * FROM users WHERE provider = $1 AND provider_id = $2',
      [provider, providerId]
    );
    return result.rows[0] || null;
  }

  static async create(data: CreateUserDTO): Promise<User> {
    const id = uuidv4();
    const result = await query(
      `INSERT INTO users (id, email, password_hash, full_name, avatar_url, phone, provider, provider_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [
        id,
        data.email.toLowerCase(),
        data.password || null,
        data.full_name,
        data.avatar_url || null,
        data.phone || null,
        data.provider || 'local',
        data.provider_id || null
      ]
    );
    return result.rows[0];
  }

  static async update(id: string, data: UpdateUserDTO): Promise<User | null> {
    const fields: string[] = [];
    const values: any[] = [];
    let paramCount = 1;

    Object.entries(data).forEach(([key, value]) => {
      if (value !== undefined) {
        fields.push(`${key} = $${paramCount}`);
        values.push(value);
        paramCount++;
      }
    });

    if (fields.length === 0) return this.findById(id);

    fields.push(`updated_at = NOW()`);
    values.push(id);

    const result = await query(
      `UPDATE users SET ${fields.join(', ')} WHERE id = $${paramCount} RETURNING *`,
      values
    );
    return result.rows[0] || null;
  }

  static async updatePassword(id: string, passwordHash: string): Promise<boolean> {
    const result = await query(
      'UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2',
      [passwordHash, id]
    );
    return (result.rowCount ?? 0) > 0;
  }

  static async deactivate(id: string): Promise<boolean> {
    const result = await query(
      'UPDATE users SET is_active = false, updated_at = NOW() WHERE id = $1',
      [id]
    );
    return (result.rowCount ?? 0) > 0;
  }

  static async makeOrganizer(id: string): Promise<User | null> {
    const result = await query(
      'UPDATE users SET is_organizer = true, updated_at = NOW() WHERE id = $1 RETURNING *',
      [id]
    );
    return result.rows[0] || null;
  }
}