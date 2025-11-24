import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { UserModel } from '../models/user.model';
import { environment } from '../config/environment';
import { 
  User, CreateUserDTO, RegisterDTO, LoginDTO, 
  AuthResponse, TokenPayload, OAuthProfile 
} from '../types/user.types';

export class AuthService {
  private static readonly SALT_ROUNDS = 12;

  static async register(data: RegisterDTO): Promise<AuthResponse> {
    // Check if user exists
    const existingUser = await UserModel.findByEmail(data.email);
    if (existingUser) {
      throw new Error('Email already registered');
    }

    // Hash password
    const passwordHash = await bcrypt.hash(data.password, this.SALT_ROUNDS);

    // Create user
    const user = await UserModel.create({
      email: data.email,
      password: passwordHash,
      full_name: data.full_name,
      phone: data.phone,
      provider: 'local'
    });

    // Generate tokens
    const tokens = this.generateTokens(user);

    return {
      user: this.sanitizeUser(user),
      ...tokens
    };
  }

  static async login(data: LoginDTO): Promise<AuthResponse> {
    const user = await UserModel.findByEmail(data.email);
    if (!user || !user.password_hash) {
      throw new Error('Invalid credentials');
    }

    if (!user.is_active) {
      throw new Error('Account is deactivated');
    }

    const isValidPassword = await bcrypt.compare(data.password, user.password_hash);
    if (!isValidPassword) {
      throw new Error('Invalid credentials');
    }

    const tokens = this.generateTokens(user);

    return {
      user: this.sanitizeUser(user),
      ...tokens
    };
  }

  static async handleOAuthLogin(profile: OAuthProfile): Promise<AuthResponse> {
    // Check if user exists with this provider
    let user = await UserModel.findByProviderId(profile.provider, profile.id);

    if (!user) {
      // Check if email exists with different provider
      const existingUser = await UserModel.findByEmail(profile.email);
      if (existingUser) {
        throw new Error('Email already registered with different method');
      }

      // Create new user
      user = await UserModel.create({
        email: profile.email,
        full_name: profile.displayName,
        avatar_url: profile.photos?.[0]?.value,
        provider: profile.provider,
        provider_id: profile.id
      });
    }

    if (!user.is_active) {
      throw new Error('Account is deactivated');
    }

    const tokens = this.generateTokens(user);

    return {
      user: this.sanitizeUser(user),
      ...tokens
    };
  }

  static async refreshToken(refreshToken: string): Promise<{ accessToken: string }> {
    try {
      const decoded = jwt.verify(refreshToken, environment.jwtRefreshSecret) as TokenPayload;
      const user = await UserModel.findById(decoded.userId);
      
      if (!user || !user.is_active) {
        throw new Error('User not found or inactive');
      }

      const accessToken = this.generateAccessToken(user);
      return { accessToken };
    } catch (error) {
      throw new Error('Invalid refresh token');
    }
  }

  static verifyAccessToken(token: string): TokenPayload {
    return jwt.verify(token, environment.jwtSecret) as TokenPayload;
  }

  private static generateTokens(user: User): { accessToken: string; refreshToken: string } {
    return {
      accessToken: this.generateAccessToken(user),
      refreshToken: this.generateRefreshToken(user)
    };
  }

  private static generateAccessToken(user: User): string {
    const payload: TokenPayload = {
      userId: user.id,
      email: user.email,
      isOrganizer: user.is_organizer
    };
    return jwt.sign(payload, environment.jwtSecret, { expiresIn: environment.jwtExpiresIn });
  }

  private static generateRefreshToken(user: User): string {
    const payload: TokenPayload = {
      userId: user.id,
      email: user.email,
      isOrganizer: user.is_organizer
    };
    return jwt.sign(payload, environment.jwtRefreshSecret, { expiresIn: environment.jwtRefreshExpiresIn });
  }

  private static sanitizeUser(user: User): Omit<User, 'password_hash'> {
    const { password_hash, ...sanitized } = user;
    return sanitized;
  }
}