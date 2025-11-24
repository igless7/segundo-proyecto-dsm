import { Response, NextFunction } from 'express';
import { AuthService } from '../services/auth.service';
import { UserModel } from '../models/user.model';
import { AuthRequest } from '../types/common.types';

export const authenticate = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({
        success: false,
        message: 'Access token required'
      });
      return;
    }

    const token = authHeader.split(' ')[1];
    const decoded = AuthService.verifyAccessToken(token);
    
    const user = await UserModel.findById(decoded.userId);
    if (!user || !user.is_active) {
      res.status(401).json({
        success: false,
        message: 'User not found or inactive'
      });
      return;
    }

    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({
      success: false,
      message: 'Invalid or expired token'
    });
  }
};

export const optionalAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      const decoded = AuthService.verifyAccessToken(token);
      const user = await UserModel.findById(decoded.userId);
      if (user && user.is_active) {
        req.user = user;
      }
    }
    
    next();
  } catch {
    // Continue without authentication
    next();
  }
};

export const requireOrganizer = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): void => {
  if (!req.user?.is_organizer) {
    res.status(403).json({
      success: false,
      message: 'Organizer access required'
    });
    return;
  }
  next();
};