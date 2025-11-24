import { Response } from 'express';
import { UserService } from '../services/user.service';
import { UploadService } from '../services/upload.service';
import { asyncHandler } from '../middlewares/error.middleware';
import { AuthRequest } from '../types/common.types';

export class UserController {
  static getProfile = asyncHandler(async (req: AuthRequest, res: Response) => {
    const user = await UserService.getUserById(req.user!.id);

    res.status(200).json({
      success: true,
      data: user
    });
  });

  static updateProfile = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { full_name, phone } = req.body;
    
    const user = await UserService.updateProfile(req.user!.id, {
      full_name,
      phone
    });

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: user
    });
  });

  static uploadAvatar = asyncHandler(async (req: AuthRequest, res: Response) => {
    if (!req.file) {
      res.status(400).json({
        success: false,
        message: 'No image file provided'
      });
      return;
    }

    const result = await UploadService.uploadAvatar(req.file.buffer);
    
    const user = await UserService.updateProfile(req.user!.id, {
      avatar_url: result.url
    });

    res.status(200).json({
      success: true,
      message: 'Avatar uploaded successfully',
      data: {
        avatar_url: result.url,
        user
      }
    });
  });

  static changePassword = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { currentPassword, newPassword } = req.body;
    
    await UserService.changePassword(req.user!.id, currentPassword, newPassword);

    res.status(200).json({
      success: true,
      message: 'Password changed successfully'
    });
  });

  static becomeOrganizer = asyncHandler(async (req: AuthRequest, res: Response) => {
    const user = await UserService.becomeOrganizer(req.user!.id);

    res.status(200).json({
      success: true,
      message: 'You are now an organizer',
      data: user
    });
  });

  static getStats = asyncHandler(async (req: AuthRequest, res: Response) => {
    const stats = await UserService.getUserStats(req.user!.id);

    res.status(200).json({
      success: true,
      data: stats
    });
  });

  static getMyEvents = asyncHandler(async (req: AuthRequest, res: Response) => {
    const events = await UserService.getUserEvents(req.user!.id);

    res.status(200).json({
      success: true,
      data: events
    });
  });

  static getMyOrganizedEvents = asyncHandler(async (req: AuthRequest, res: Response) => {
    const events = await UserService.getUserOrganizedEvents(req.user!.id);

    res.status(200).json({
      success: true,
      data: events
    });
  });

  static getMyComments = asyncHandler(async (req: AuthRequest, res: Response) => {
    const comments = await UserService.getUserComments(req.user!.id);

    res.status(200).json({
      success: true,
      data: comments
    });
  });

  static deactivateAccount = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { password } = req.body;
    
    await UserService.deactivateAccount(req.user!.id, password);

    res.status(200).json({
      success: true,
      message: 'Account deactivated successfully'
    });
  });
}