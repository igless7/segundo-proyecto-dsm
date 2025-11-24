import { CommentModel } from '../models/comment.model';
import { ParticipantModel } from '../models/participant.model';
import { EventModel } from '../models/event.model';
import { NotificationService } from './notification.service';
import { Comment, CommentWithUser, CreateCommentDTO } from '../types/common.types';

export class CommentService {
  static async createComment(
    eventId: string, 
    userId: string, 
    data: CreateCommentDTO
  ): Promise<CommentWithUser> {
    // Verify event exists
    const event = await EventModel.findById(eventId);
    if (!event) {
      throw new Error('Event not found');
    }

    // Check if event has ended (can only comment on past events)
    const eventDate = new Date(event.event_date);
    if (eventDate > new Date()) {
      throw new Error('Cannot comment on upcoming events');
    }

    // Verify user attended the event
    const participant = await ParticipantModel.findByEventAndUser(eventId, userId);
    if (!participant || participant.status !== 'confirmed') {
      throw new Error('Only confirmed participants can comment');
    }

    // Check if user already commented
    const hasCommented = await CommentModel.hasUserCommented(eventId, userId);
    if (hasCommented) {
      throw new Error('You have already commented on this event');
    }

    // Validate rating
    if (data.rating < 1 || data.rating > 5) {
      throw new Error('Rating must be between 1 and 5');
    }

    // Create comment
    const comment = await CommentModel.create(eventId, userId, data);

    // Notify organizer
    await NotificationService.notifyNewComment(eventId, event.organizer_id, userId);

    // Return with user info
    return CommentModel.findByIdWithUser(comment.id) as Promise<CommentWithUser>;
  }

  static async getEventComments(
    eventId: string, 
    page: number = 1, 
    limit: number = 10
  ): Promise<{ comments: CommentWithUser[]; total: number; averageRating: number }> {
    const event = await EventModel.findById(eventId);
    if (!event) {
      throw new Error('Event not found');
    }

    const { comments, total } = await CommentModel.findByEvent(eventId, page, limit);
    const averageRating = await CommentModel.getAverageRating(eventId);

    return { comments, total, averageRating };
  }

  static async updateComment(
    commentId: string, 
    userId: string, 
    data: Partial<CreateCommentDTO>
  ): Promise<Comment> {
    const comment = await CommentModel.findById(commentId);
    if (!comment) {
      throw new Error('Comment not found');
    }

    if (comment.user_id !== userId) {
      throw new Error('Not authorized to update this comment');
    }

    if (data.rating !== undefined && (data.rating < 1 || data.rating > 5)) {
      throw new Error('Rating must be between 1 and 5');
    }

    const updated = await CommentModel.update(commentId, data);
    if (!updated) {
      throw new Error('Failed to update comment');
    }

    return updated;
  }

  static async deleteComment(commentId: string, userId: string): Promise<void> {
    const comment = await CommentModel.findById(commentId);
    if (!comment) {
      throw new Error('Comment not found');
    }

    if (comment.user_id !== userId) {
      throw new Error('Not authorized to delete this comment');
    }

    await CommentModel.delete(commentId);
  }

  static async getUserComments(userId: string): Promise<CommentWithUser[]> {
    return CommentModel.findByUser(userId);
  }
}