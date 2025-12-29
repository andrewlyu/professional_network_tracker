import { describe, it, expect, beforeEach, vi } from 'vitest';

// Mock Prisma client before importing service
vi.mock('../../../src/lib/prisma.js', () => ({
  prisma: {
    reminder: {
      findMany: vi.fn(),
    },
    notification: {
      create: vi.fn(),
      findFirst: vi.fn(),
    },
  },
}));

import { prisma } from '../../../src/lib/prisma.js';
import { NotificationService } from '../../../src/services/notification.js';
import { NotificationStatus, NotificationChannel } from '../../../src/models/types.js';

describe('NotificationService.createForDueReminders()', () => {
  let notificationService: NotificationService;

  beforeEach(() => {
    notificationService = new NotificationService();
    vi.clearAllMocks();
  });

  it('should create notifications for due reminders', async () => {
    const now = new Date();
    const dueReminders = [
      {
        id: 'reminder-1',
        userId: 'user-1',
        contactId: 'contact-1',
        dueAt: new Date(now.getTime() - 60000), // Due 1 minute ago
        note: 'Follow up',
        status: 'PENDING',
        createdAt: now,
        updatedAt: now,
        completedAt: null,
        user: { id: 'user-1', email: 'user@example.com', name: 'Test User' },
      },
    ];

    vi.mocked(prisma.reminder.findMany).mockResolvedValue(dueReminders);
    vi.mocked(prisma.notification.findFirst).mockResolvedValue(null);
    vi.mocked(prisma.notification.create).mockResolvedValue({
      id: 'notification-1',
      reminderId: 'reminder-1',
      channel: NotificationChannel.EMAIL,
      status: NotificationStatus.PENDING,
      attempts: 0,
      sentAt: null,
      createdAt: now,
    });

    const result = await notificationService.createForDueReminders();

    expect(result).toBe(1);
    expect(prisma.reminder.findMany).toHaveBeenCalled();
    expect(prisma.notification.create).toHaveBeenCalledWith({
      data: {
        reminderId: 'reminder-1',
        channel: NotificationChannel.EMAIL,
        status: NotificationStatus.PENDING,
        attempts: 0,
      },
    });
  });

  it('should not create duplicate notifications', async () => {
    const now = new Date();
    const dueReminders = [
      {
        id: 'reminder-1',
        userId: 'user-1',
        contactId: 'contact-1',
        dueAt: new Date(now.getTime() - 60000),
        note: 'Follow up',
        status: 'PENDING',
        createdAt: now,
        updatedAt: now,
        completedAt: null,
        user: { id: 'user-1', email: 'user@example.com', name: 'Test User' },
      },
    ];

    // Already has a notification
    const existingNotification = {
      id: 'notification-existing',
      reminderId: 'reminder-1',
      channel: NotificationChannel.EMAIL,
      status: NotificationStatus.PENDING,
      attempts: 0,
      sentAt: null,
      createdAt: now,
    };

    vi.mocked(prisma.reminder.findMany).mockResolvedValue(dueReminders);
    vi.mocked(prisma.notification.findFirst).mockResolvedValue(existingNotification);

    const result = await notificationService.createForDueReminders();

    expect(result).toBe(0);
    expect(prisma.notification.create).not.toHaveBeenCalled();
  });

  it('should return 0 when no due reminders exist', async () => {
    vi.mocked(prisma.reminder.findMany).mockResolvedValue([]);

    const result = await notificationService.createForDueReminders();

    expect(result).toBe(0);
    expect(prisma.notification.create).not.toHaveBeenCalled();
  });

  it('should only find pending reminders that are due', async () => {
    await notificationService.createForDueReminders();

    expect(prisma.reminder.findMany).toHaveBeenCalledWith({
      where: {
        status: 'PENDING',
        dueAt: {
          lte: expect.any(Date),
        },
      },
      include: {
        user: true,
      },
    });
  });
});
