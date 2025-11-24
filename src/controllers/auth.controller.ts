import { Request, Response } from 'express';
import { AuthService } from '../services/auth.service';
import { asyncHandler } from '../middlewares/error.middleware';
import { AuthRequest } from '../types/common.types';

export class AuthController {
  static register = asyncHandler(async (req: Request, res: Response) => {
    const { email, password, full_name, phone } = req.body;
    
    const result = await AuthService.register({
      email,
      password,
      full_name,
      phone
    });

    res.status(201).json({
      success: true,
      message: 'Registration successful',
      data: result
    });
  });

  static login = asyncHandler(async (req: Request, res: Response) => {
    const { email, password } = req.body;
    
    const result = await AuthService.login({ email, password });

    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: result
    });
  });

  static refreshToken = asyncHandler(async (req: Request, res: Response) => {
    const { refreshToken } = req.body;
    
    if (!refreshToken) {
      res.status(400).json({
        success: false,
        message: 'Refresh token required'
      });
      return;
    }

    const result = await AuthService.refreshToken(refreshToken);

    res.status(200).json({
      success: true,
      data: result
    });
  });

  static getProfile = asyncHandler(async (req: AuthRequest, res: Response) => {
    res.status(200).json({
      success: true,
      data: req.user
    });
  });

  static googleCallback = asyncHandler(async (req: Request, res: Response) => {
    // This is handled by passport, user will be in req.user
    const user = req.user as any;
    
    const result = await AuthService.handleOAuthLogin({
      id: user.id,
      email: user.emails[0].value,
      displayName: user.displayName,
      photos: user.photos,
      provider: 'google'
    });

    // Redirect to mobile app or frontend with tokens
    res.redirect(`communityevents://auth?token=${result.accessToken}&refresh=${result.refreshToken}`);
  });

  static facebookCallback = asyncHandler(async (req: Request, res: Response) => {
    const user = req.user as any;
    
    const result = await AuthService.handleOAuthLogin({
      id: user.id,
      email: user.emails[0].value,
      displayName: user.displayName,
      photos: user.photos,
      provider: 'facebook'
    });

    res.redirect(`communityevents://auth?token=${result.accessToken}&refresh=${result.refreshToken}`);
  });

  static logout = asyncHandler(async (req: AuthRequest, res: Response) => {
    // In a real app, you might want to blacklist the token
    res.status(200).json({
      success: true,
      message: 'Logged out successfully'
    });
  });
}