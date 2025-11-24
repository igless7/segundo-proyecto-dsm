import { Request } from 'express';
import { User } from './user.types';

// Extended Request with authenticated user
export interface AuthRequest extends Request {
  user?: User;
}

// API Response types
export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
  meta?: PaginationMeta;
}

export interface PaginationMeta {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface PaginatedResult<T> {
  data: T[];
  meta: PaginationMeta;
}

// Comment types
export interface Comment {
  id: string;
  event_id: string;
  user_id: string;
  content: string;
  rating: number;
  created_at: Date;
  updated_at: Date;
}

export interface CommentWithUser extends Comment {
  user_name: string;
  user_avatar?: string;
}

export interface CreateCommentDTO {
  content: string;
  rating: number;
}

// Notification types
export type NotificationType = 'reminder' | 'update' | 'cancelled' | 'new_comment';

export interface Notification {
  id: string;
  user_id: string;
  event_id: string;
  type: NotificationType;
  title: string;
  message: string;
  is_read: boolean;
  created_at: Date;
}

// Social share types
export type SharePlatform = 'facebook' | 'twitter' | 'whatsapp' | 'email';

export interface SocialShare {
  id: string;
  event_id: string;
  user_id: string;
  platform: SharePlatform;
  shared_at: Date;
}

// Statistics
export interface UserStats {
  eventsOrganized: number;
  eventsAttended: number;
  commentsWritten: number;
  averageRatingGiven: number;
}

export interface EventStats {
  totalParticipants: number;
  confirmedParticipants: number;
  pendingParticipants: number;
  averageRating: number;
  totalComments: number;
  totalShares: number;
}