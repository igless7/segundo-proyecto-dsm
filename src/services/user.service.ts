import bcrypt from 'bcryptjs';
import { UserModel } from '../models/user.model';
import { ParticipantModel } from '../models/participant.model';
import { CommentModel } from '../models/comment.model';
import { EventModel } from '../models/event.model';
import { User, UpdateUserDTO } from '../types/user.types';
import { UserStats } from '../types/common.types';
import { query } from '../config/database';

export class UserService {
  private static readonly SALT_ROUNDS = 12;

  static async getUserById(userId: string): Promise<Omit<User, 'password_hash'>> {
    const user = await UserModel.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    const { password_hash, ...safeUser } = user;
    return safeUser;
  }

  static async updateProfile(userId: string, data: UpdateUserDTO): Promise<Omit<User, 'password_hash'>> {
    const user = await UserModel.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    const updated = await UserModel.update(userId, data);
    if (!updated) {
      throw new Error('Failed to update profile');
    }

    const { password_hash, ...safeUser } = updated;
    return safeUser;
  }

  static async changePassword(
    userId: string, 
    currentPassword: string, 
    newPassword: string
  ): Promise<void> {
    const user = await UserModel.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    if (!user.password_hash) {
      throw new Error('Cannot change password for social login accounts');
    }

    const isValid = await bcrypt.compare(currentPassword, user.password_hash);
    if (!isValid) {
      throw new Error('Current password is incorrect');
    }

    if (newPassword.length < 8) {
      throw new Error('New password must be at least 8 characters');
    }

    const passwordHash = await bcrypt.hash(newPassword, this.SALT_ROUNDS);
    await UserModel.updatePassword(userId, passwordHash);
  }

  static async becomeOrganizer(userId: string): Promise<Omit<User, 'password_hash'>> {
    const user = await UserModel.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    if (user.is_organizer) {
      throw new Error('User is already an organizer');
    }

    const updated = await UserModel.makeOrganizer(userId);
    if (!updated) {
      throw new Error('Failed to update user role');
    }

    const { password_hash, ...safeUser } = updated;
    return safeUser;
  }

  static async deactivateAccount(userId: string, password: string): Promise<void> {
    const user = await UserModel.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    // Verify password for local accounts
    if (user.password_hash) {
      const isValid = await bcrypt.compare(password, user.password_hash);
      if (!isValid) {
        throw new Error('Password is incorrect');
      }
    }

    await UserModel.deactivate(userId);
  }

  static async getUserStats(userId: string): Promise<UserStats> {
    const result = await query(
      `SELECT 
        (SELECT COUNT(*) FROM events WHERE organizer_id = $1) as events_organized,
        (SELECT COUNT(*) FROM event_participants WHERE user_id = $1 AND status = 'confirmed') as events_attended,
        (SELECT COUNT(*) FROM comments WHERE user_id = $1) as comments_written,
        (SELECT COALESCE(AVG(rating), 0) FROM comments WHERE user_id = $1) as average_rating_given`,
      [userId]
    );

    const row = result.rows[0];
    return {
      eventsOrganized: parseInt(row.events_organized, 10),
      eventsAttended: parseInt(row.events_attended, 10),
      commentsWritten: parseInt(row.comments_written, 10),
      averageRatingGiven: parseFloat(row.average_rating_given)
    };
  }

  static async getUserEvents(userId: string): Promise<any[]> {
    return ParticipantModel.findByUser(userId, 'confirmed');
  }

  static async getUserOrganizedEvents(userId: string): Promise<any[]> {
    const result = await EventModel.findAll({ organizerId: userId, limit: 100 });
    return result.data;
  }

  static async getUserComments(userId: string): Promise<any[]> {
    return CommentModel.findByUser(userId);
  }
}