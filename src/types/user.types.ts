export type AuthProvider = 'local' | 'google' | 'facebook';

export interface User {
  id: string;
  email: string;
  password_hash?: string;
  full_name: string;
  avatar_url?: string;
  phone?: string;
  provider: AuthProvider;
  provider_id?: string;
  is_organizer: boolean;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface CreateUserDTO {
  email: string;
  password?: string;
  full_name: string;
  avatar_url?: string;
  phone?: string;
  provider?: AuthProvider;
  provider_id?: string;
}

export interface UpdateUserDTO {
  full_name?: string;
  avatar_url?: string;
  phone?: string;
  is_organizer?: boolean;
}

export interface LoginDTO {
  email: string;
  password: string;
}

export interface RegisterDTO {
  email: string;
  password: string;
  full_name: string;
  phone?: string;
}

export interface AuthResponse {
  user: Omit<User, 'password_hash'>;
  accessToken: string;
  refreshToken: string;
}

export interface TokenPayload {
  userId: string;
  email: string;
  isOrganizer: boolean;
}

export interface OAuthProfile {
  id: string;
  email: string;
  displayName: string;
  photos?: Array<{ value: string }>;
  provider: AuthProvider;
}