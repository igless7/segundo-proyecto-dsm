import { Request, Response } from 'express';
import { EventService } from '../services/event.service';
import { asyncHandler } from '../middlewares/error.middleware';
import { AuthRequest } from '../types/common.types';

export class EventController {
  static createEvent = asyncHandler(async (req: AuthRequest, res: Response) => {
    const event = await EventService.createEvent(req.user!.id, req.body);

    res.status(201).json({
      success: true,
      message: 'Event created successfully',
      data: event
    });
  });

  static getEvents = asyncHandler(async (req: Request, res: Response) => {
    const filters = {
      category: req.query.category as string,
      status: req.query.status as string,
      startDate: req.query.startDate as string,
      endDate: req.query.endDate as string,
      search: req.query.search as string,
      organizerId: req.query.organizerId as string,
      page: parseInt(req.query.page as string) || 1,
      limit: parseInt(req.query.limit as string) || 10
    };

    const result = await EventService.getEvents(filters);

    res.status(200).json({
      success: true,
      data: result.data,
      meta: result.meta
    });
  });

  static getUpcomingEvents = asyncHandler(async (req: Request, res: Response) => {
    const limit = parseInt(req.query.limit as string) || 10;
    const events = await EventService.getUpcomingEvents(limit);

    res.status(200).json({
      success: true,
      data: events
    });
  });

  static getEventById = asyncHandler(async (req: AuthRequest, res: Response) => {
    const event = await EventService.getEventById(req.params.id, req.user?.id);

    res.status(200).json({
      success: true,
      data: event
    });
  });

  static updateEvent = asyncHandler(async (req: AuthRequest, res: Response) => {
    const event = await EventService.updateEvent(
      req.params.id,
      req.user!.id,
      req.body
    );

    res.status(200).json({
      success: true,
      message: 'Event updated successfully',
      data: event
    });
  });

  static deleteEvent = asyncHandler(async (req: AuthRequest, res: Response) => {
    await EventService.deleteEvent(req.params.id, req.user!.id);

    res.status(200).json({
      success: true,
      message: 'Event deleted successfully'
    });
  });

  static cancelEvent = asyncHandler(async (req: AuthRequest, res: Response) => {
    const event = await EventService.cancelEvent(req.params.id, req.user!.id);

    res.status(200).json({
      success: true,
      message: 'Event cancelled successfully',
      data: event
    });
  });

  static registerForEvent = asyncHandler(async (req: AuthRequest, res: Response) => {
    await EventService.registerForEvent(req.params.id, req.user!.id);

    res.status(200).json({
      success: true,
      message: 'Successfully registered for event'
    });
  });

  static cancelRegistration = asyncHandler(async (req: AuthRequest, res: Response) => {
    await EventService.cancelRegistration(req.params.id, req.user!.id);

    res.status(200).json({
      success: true,
      message: 'Registration cancelled'
    });
  });

  static getEventParticipants = asyncHandler(async (req: Request, res: Response) => {
    const participants = await EventService.getEventParticipants(req.params.id);

    res.status(200).json({
      success: true,
      data: participants
    });
  });

  static getEventStats = asyncHandler(async (req: Request, res: Response) => {
    const stats = await EventService.getEventStats(req.params.id);

    res.status(200).json({
      success: true,
      data: stats
    });
  });

  static getMyEvents = asyncHandler(async (req: AuthRequest, res: Response) => {
    const events = await EventService.getUserEvents(req.user!.id);

    res.status(200).json({
      success: true,
      data: events
    });
  });

  static getMyEventHistory = asyncHandler(async (req: AuthRequest, res: Response) => {
    const events = await EventService.getUserEventHistory(req.user!.id);

    res.status(200).json({
      success: true,
      data: events
    });
  });
}