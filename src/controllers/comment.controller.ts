import { Request, Response } from 'express';
import { CommentService } from '../services/comment.service';
import { asyncHandler } from '../middlewares/error.middleware';
import { AuthRequest } from '../types/common.types';

export class CommentController {
  static createComment = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { eventId } = req.params;
    const { content, rating } = req.body;

    const comment = await CommentService.createComment(eventId, req.user!.id, { content, rating });

    res.status(201).json({
      success: true,
      message: 'Comment added successfully',
      data: comment
    });
  });

  static getEventComments = asyncHandler(async (req: Request, res: Response) => {
    const { eventId } = req.params;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;

    const result = await CommentService.getEventComments(eventId, page, limit);

    res.status(200).json({
      success: true,
      data: result.comments,
      meta: { total: result.total, averageRating: result.averageRating, page, limit }
    });
  });

  static updateComment = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const { content, rating } = req.body;

    const comment = await CommentService.updateComment(id, req.user!.id, { content, rating });

    res.status(200).json({ success: true, message: 'Comment updated', data: comment });
  });

  static deleteComment = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    await CommentService.deleteComment(id, req.user!.id);
    res.status(200).json({ success: true, message: 'Comment deleted' });
  });

  static getUserComments = asyncHandler(async (req: AuthRequest, res: Response) => {
    const comments = await CommentService.getUserComments(req.user!.id);
    res.status(200).json({ success: true, data: comments });
  });
}