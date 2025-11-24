import { EventModel } from '../models/event.model';
import { ParticipantModel } from '../models/participant.model';
import { 
  Event, EventWithDetails, CreateEventDTO, 
  UpdateEventDTO, EventFilters 
} from '../types/event.types';
import { PaginatedResult, EventStats } from '../types/common.types';
import { query } from '../config/database';

export class EventService {
  static async createEvent(organizerId: string, data: CreateEventDTO): Promise<Event> {
    // Validate event date is in the future
    const eventDate = new Date(data.event_date);
    if (eventDate <= new Date()) {
      throw new Error('Event date must be in the future');
    }

    return EventModel.create(organizerId, data);
  }

  static async getEventById(eventId: string, userId?: string): Promise<EventWithDetails> {
    const event = await EventModel.findByIdWithDetails(eventId, userId);
    if (!event) {
      throw new Error('Event not found');
    }
    return event;
  }

  static async getEvents(filters: EventFilters): Promise<PaginatedResult<EventWithDetails>> {
    return EventModel.findAll(filters);
  }

  static async getUpcomingEvents(limit: number = 10): Promise<EventWithDetails[]> {
    return EventModel.getUpcoming(limit);
  }

  static async updateEvent(eventId: string, organizerId: string, data: UpdateEventDTO): Promise<Event> {
    const event = await EventModel.findById(eventId);
    if (!event) {
      throw new Error('Event not found');
    }
    if (event.organizer_id !== organizerId) {
      throw new Error('Not authorized to update this event');
    }

    const updated = await EventModel.update(eventId, data);
    if (!updated) {
      throw new Error('Failed to update event');
    }
    return updated;
  }

  static async deleteEvent(eventId: string, organizerId: string): Promise<void> {
    const event = await EventModel.findById(eventId);
    if (!event) {
      throw new Error('Event not found');
    }
    if (event.organizer_id !== organizerId) {
      throw new Error('Not authorized to delete this event');
    }

    await EventModel.delete(eventId);
  }

  static async cancelEvent(eventId: string, organizerId: string): Promise<Event> {
    const event = await EventModel.findById(eventId);
    if (!event) {
      throw new Error('Event not found');
    }
    if (event.organizer_id !== organizerId) {
      throw new Error('Not authorized to cancel this event');
    }

    const updated = await EventModel.update(eventId, { status: 'cancelled' });
    if (!updated) {
      throw new Error('Failed to cancel event');
    }
    
    // TODO: Notify all participants about cancellation
    
    return updated;
  }

  static async registerForEvent(eventId: string, userId: string): Promise<void> {
    const event = await EventModel.findById(eventId);
    if (!event) {
      throw new Error('Event not found');
    }
    if (event.status !== 'published') {
      throw new Error('Cannot register for this event');
    }

    // Check max participants
    if (event.max_participants) {
      const currentCount = await ParticipantModel.countByEvent(eventId);
      if (currentCount >= event.max_participants) {
        throw new Error('Event is full');
      }
    }

    await ParticipantModel.register(eventId, userId);
  }

  static async cancelRegistration(eventId: string, userId: string): Promise<void> {
    const participant = await ParticipantModel.findByEventAndUser(eventId, userId);
    if (!participant) {
      throw new Error('Not registered for this event');
    }

    await ParticipantModel.cancel(eventId, userId);
  }

  static async getEventParticipants(eventId: string): Promise<any[]> {
    return ParticipantModel.findByEvent(eventId, 'confirmed');
  }

  static async getUserEvents(userId: string): Promise<any[]> {
    return ParticipantModel.findByUser(userId);
  }

  static async getUserEventHistory(userId: string): Promise<any[]> {
    return ParticipantModel.getUserEventHistory(userId);
  }

  static async getEventStats(eventId: string): Promise<EventStats> {
    const result = await query(
      `SELECT 
        (SELECT COUNT(*) FROM event_participants WHERE event_id = $1) as total_participants,
        (SELECT COUNT(*) FROM event_participants WHERE event_id = $1 AND status = 'confirmed') as confirmed_participants,
        (SELECT COUNT(*) FROM event_participants WHERE event_id = $1 AND status = 'pending') as pending_participants,
        (SELECT COALESCE(AVG(rating), 0) FROM comments WHERE event_id = $1) as average_rating,
        (SELECT COUNT(*) FROM comments WHERE event_id = $1) as total_comments,
        (SELECT COUNT(*) FROM social_shares WHERE event_id = $1) as total_shares`,
      [eventId]
    );
    return result.rows[0];
  }
}