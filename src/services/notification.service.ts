import { NotificationModel, CreateNotificationDTO } from '../models/notification.model';
import { ParticipantModel } from '../models/participant.model';
import { EventModel } from '../models/event.model';
import { UserModel } from '../models/user.model';
import { Notification } from '../types/common.types';

export class NotificationService {
  static async getUserNotifications(
    userId: string,
    unreadOnly: boolean = false,
    page: number = 1,
    limit: number = 20
  ): Promise<{ notifications: Notification[]; total: number; unreadCount: number }> {
    return NotificationModel.findByUser(userId, unreadOnly, page, limit);
  }

  static async markAsRead(notificationId: string, userId: string): Promise<void> {
    const success = await NotificationModel.markAsRead(notificationId, userId);
    if (!success) {
      throw new Error('Notification not found');
    }
  }

  static async markAllAsRead(userId: string): Promise<number> {
    return NotificationModel.markAllAsRead(userId);
  }

  static async deleteNotification(notificationId: string, userId: string): Promise<void> {
    const success = await NotificationModel.delete(notificationId, userId);
    if (!success) {
      throw new Error('Notification not found');
    }
  }

  // Event-related notifications
  static async notifyEventUpdate(eventId: string, organizerId: string): Promise<void> {
    const event = await EventModel.findById(eventId);
    if (!event) return;

    const participants = await ParticipantModel.findByEvent(eventId, 'confirmed');
    
    const notifications: CreateNotificationDTO[] = participants
      .filter(p => p.user_id !== organizerId)
      .map(p => ({
        userId: p.user_id,
        eventId,
        type: 'update' as const,
        title: 'Evento actualizado',
        message: `El evento "${event.title}" ha sido actualizado. Revisa los nuevos detalles.`
      }));

    if (notifications.length > 0) {
      await NotificationModel.createBulk(notifications);
    }
  }

  static async notifyEventCancelled(eventId: string): Promise<void> {
    const event = await EventModel.findById(eventId);
    if (!event) return;

    const participants = await ParticipantModel.findByEvent(eventId, 'confirmed');
    
    const notifications: CreateNotificationDTO[] = participants.map(p => ({
      userId: p.user_id,
      eventId,
      type: 'cancelled' as const,
      title: 'Evento cancelado',
      message: `Lamentablemente, el evento "${event.title}" ha sido cancelado.`
    }));

    if (notifications.length > 0) {
      await NotificationModel.createBulk(notifications);
    }
  }

  static async notifyEventReminder(eventId: string): Promise<void> {
    const event = await EventModel.findById(eventId);
    if (!event) return;

    const participants = await ParticipantModel.findByEvent(eventId, 'confirmed');
    
    const notifications: CreateNotificationDTO[] = participants.map(p => ({
      userId: p.user_id,
      eventId,
      type: 'reminder' as const,
      title: 'Recordatorio de evento',
      message: `¡No olvides! El evento "${event.title}" es mañana a las ${event.start_time}.`
    }));

    if (notifications.length > 0) {
      await NotificationModel.createBulk(notifications);
    }
  }

  static async notifyNewComment(eventId: string, organizerId: string, commenterId: string): Promise<void> {
    const event = await EventModel.findById(eventId);
    const commenter = await UserModel.findById(commenterId);
    if (!event || !commenter) return;

    await NotificationModel.create({
      userId: organizerId,
      eventId,
      type: 'new_comment',
      title: 'Nuevo comentario',
      message: `${commenter.full_name} ha dejado un comentario en tu evento "${event.title}".`
    });
  }

  static async notifyNewParticipant(eventId: string, organizerId: string, participantId: string): Promise<void> {
    const event = await EventModel.findById(eventId);
    const participant = await UserModel.findById(participantId);
    if (!event || !participant) return;

    await NotificationModel.create({
      userId: organizerId,
      eventId,
      type: 'update',
      title: 'Nuevo participante',
      message: `${participant.full_name} se ha registrado en tu evento "${event.title}".`
    });
  }

  // Cleanup old notifications
  static async cleanupOldNotifications(daysOld: number = 30): Promise<number> {
    return NotificationModel.deleteOld(daysOld);
  }
}