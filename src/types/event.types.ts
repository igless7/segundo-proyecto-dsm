export type EventStatus = 'draft' | 'published' | 'cancelled' | 'completed';
export type ParticipantStatus = 'confirmed' | 'pending' | 'cancelled';
export type EventCategory = 
  | 'community' 
  | 'sports' 
  | 'culture' 
  | 'education' 
  | 'charity' 
  | 'social' 
  | 'health' 
  | 'environment'
  | 'other';

export interface Event {
  id: string;
  organizer_id: string;
  title: string;
  description: string;
  event_date: Date;
  start_time: string;
  end_time: string;
  location_name: string;
  latitude?: number;
  longitude?: number;
  category: EventCategory;
  image_url?: string;
  max_participants?: number;
  status: EventStatus;
  created_at: Date;
  updated_at: Date;
}

export interface EventWithDetails extends Event {
  organizer_name: string;
  organizer_avatar?: string;
  participants_count: number;
  average_rating?: number;
  comments_count: number;
  is_user_registered?: boolean;
}

export interface CreateEventDTO {
  title: string;
  description: string;
  event_date: string;
  start_time: string;
  end_time: string;
  location_name: string;
  latitude?: number;
  longitude?: number;
  category: EventCategory;
  image_url?: string;
  max_participants?: number;
}

export interface UpdateEventDTO {
  title?: string;
  description?: string;
  event_date?: string;
  start_time?: string;
  end_time?: string;
  location_name?: string;
  latitude?: number;
  longitude?: number;
  category?: EventCategory;
  image_url?: string;
  max_participants?: number;
  status?: EventStatus;
}

export interface EventParticipant {
  id: string;
  event_id: string;
  user_id: string;
  status: ParticipantStatus;
  registered_at: Date;
  updated_at: Date;
}

export interface EventFilters {
  category?: EventCategory;
  status?: EventStatus;
  startDate?: string;
  endDate?: string;
  search?: string;
  organizerId?: string;
  page?: number;
  limit?: number;
}