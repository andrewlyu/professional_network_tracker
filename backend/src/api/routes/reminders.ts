import { Router, Request, Response, NextFunction } from 'express';
import { authMiddleware } from '../middleware/auth.js';
import { ReminderService } from '../../services/reminder.js';
import { NotificationService } from '../../services/notification.js';
import { validateCreateReminderInput, validateUpdateReminderInput } from '../validators/reminder.js';
import { ZodError } from 'zod';

const router = Router();
const reminderService = new ReminderService();
const notificationService = new NotificationService();

// All reminder routes require authentication
router.use(authMiddleware);

// Error wrapper for async handlers
const asyncHandler = (fn: (req: Request, res: Response, next: NextFunction) => Promise<void>) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

// GET /reminders/export - Export reminders (must be before :id route)
router.get(
  '/export',
  asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.id;
    const exportData = await reminderService.export(userId);
    res.json(exportData);
  })
);

// POST /reminders - Create a reminder
router.post(
  '/',
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const input = validateCreateReminderInput(req.body);
      const userId = req.user!.id;

      const reminder = await reminderService.create(userId, input);
      res.status(201).json(reminder);
    } catch (error) {
      if (error instanceof ZodError) {
        res.status(400).json({
          error: 'Validation Error',
          message: error.errors.map((e) => e.message).join(', '),
          details: error.errors,
        });
        return;
      }
      if (error instanceof Error && error.message.includes('must be in the future')) {
        res.status(400).json({
          error: 'Validation Error',
          message: error.message,
        });
        return;
      }
      throw error;
    }
  })
);

// GET /reminders/:id - Get a reminder by ID
router.get(
  '/:id',
  asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.id;
    const { id } = req.params;

    const reminder = await reminderService.getById(userId, id);

    if (!reminder) {
      res.status(404).json({
        error: 'Reminder not found',
        message: 'The requested reminder does not exist or you do not have access to it',
      });
      return;
    }

    res.json(reminder);
  })
);

// GET /reminders - List reminders
router.get(
  '/',
  asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.id;
    const { status, limit, offset } = req.query;

    const reminders = await reminderService.list(userId, {
      status: status as string | undefined,
      limit: limit ? parseInt(limit as string, 10) : undefined,
      offset: offset ? parseInt(offset as string, 10) : undefined,
    });

    const overdueCount = reminders.filter((r) => r.isOverdue).length;

    res.json({
      data: reminders,
      meta: {
        total: reminders.length,
        overdueCount,
      },
    });
  })
);

// PATCH /reminders/:id - Update a reminder
router.patch(
  '/:id',
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const input = validateUpdateReminderInput(req.body);
      const userId = req.user!.id;
      const { id } = req.params;

      const reminder = await reminderService.update(userId, id, input);
      res.json(reminder);
    } catch (error) {
      if (error instanceof ZodError) {
        res.status(400).json({
          error: 'Validation Error',
          message: error.errors.map((e) => e.message).join(', '),
          details: error.errors,
        });
        return;
      }
      if (error instanceof Error) {
        if (error.message === 'Reminder not found') {
          res.status(404).json({ error: error.message });
          return;
        }
        if (error.message.includes('must be in the future')) {
          res.status(400).json({ error: 'Validation Error', message: error.message });
          return;
        }
      }
      throw error;
    }
  })
);

// POST /reminders/:id/complete - Mark a reminder as complete
router.post(
  '/:id/complete',
  asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.id;
    const { id } = req.params;

    try {
      const reminder = await reminderService.complete(userId, id);
      res.json(reminder);
    } catch (error) {
      if (error instanceof Error && error.message === 'Reminder not found') {
        res.status(404).json({ error: error.message });
        return;
      }
      throw error;
    }
  })
);

// DELETE /reminders/:id - Soft delete a reminder
router.delete(
  '/:id',
  asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.id;
    const { id } = req.params;

    try {
      await reminderService.delete(userId, id);
      res.status(204).send();
    } catch (error) {
      if (error instanceof Error && error.message === 'Reminder not found') {
        res.status(404).json({ error: error.message });
        return;
      }
      throw error;
    }
  })
);

// GET /reminders/:id/notifications - Get notifications for a reminder
router.get(
  '/:id/notifications',
  asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.id;
    const { id } = req.params;

    // First verify the reminder belongs to the user
    const reminder = await reminderService.getById(userId, id);
    if (!reminder) {
      res.status(404).json({
        error: 'Reminder not found',
        message: 'The requested reminder does not exist or you do not have access to it',
      });
      return;
    }

    const notifications = await notificationService.getByReminderId(id);
    res.json(notifications);
  })
);

export { router as reminderRouter };
