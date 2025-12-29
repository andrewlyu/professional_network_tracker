import { describe, it, expect, beforeEach, vi } from 'vitest';

// Mock dependencies
vi.mock('../../../src/lib/prisma.js', () => ({
  prisma: {
    reminder: {
      findMany: vi.fn(),
    },
    notification: {
      create: vi.fn(),
      findMany: vi.fn(),
      findFirst: vi.fn(),
      update: vi.fn(),
    },
  },
}));

vi.mock('../../../src/lib/email.js', () => ({
  emailClient: {
    sendEmail: vi.fn(),
  },
}));

import { prisma } from '../../../src/lib/prisma.js';
import { emailClient } from '../../../src/lib/email.js';
import { runNotificationJob } from '../../../src/jobs/notificationJob.js';
import { NotificationStatus, NotificationChannel } from '../../../src/models/types.js';

describe('Notification Job Integration', () => {
  const now = new Date();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should process end-to-end: create notifications for due reminders and send them', async () => {
    // Setup: A due reminder exists
    const dueReminder = {
      id: 'reminder-1',
      userId: 'user-1',
      contactId: 'contact-1',
      dueAt: new Date(now.getTime() - 60000), // Due 1 minute ago
      note: 'Follow up with client',
      status: 'PENDING',
      createdAt: now,
      updatedAt: now,
      completedAt: null,
      user: { id: 'user-1', email: 'user@example.com', name: 'Test User' },
    };

    // Mock: First call for creating notifications
    vi.mocked(prisma.reminder.findMany).mockResolvedValue([dueReminder]);
    vi.mocked(prisma.notification.findFirst).mockResolvedValue(null);

    const createdNotification = {
      id: 'notification-1',
      reminderId: 'reminder-1',
      channel: NotificationChannel.EMAIL,
      status: NotificationStatus.PENDING,
      attempts: 0,
      sentAt: null,
      createdAt: now,
    };
    vi.mocked(prisma.notification.create).mockResolvedValue(createdNotification);

    // Mock: Second call for sending notifications
    vi.mocked(prisma.notification.findMany).mockResolvedValue([
      {
        ...createdNotification,
        reminder: dueReminder,
      },
    ]);
    vi.mocked(emailClient.sendEmail).mockResolvedValue({ success: true, messageId: 'msg-1' });
    vi.mocked(prisma.notification.update).mockResolvedValue({
      ...createdNotification,
      status: NotificationStatus.SENT,
      sentAt: now,
      attempts: 1,
    });

    // Execute the job
    const result = await runNotificationJob();

    // Verify
    expect(result.created).toBe(1);
    expect(result.sent).toBe(1);
    expect(result.failed).toBe(0);
    expect(prisma.notification.create).toHaveBeenCalledTimes(1);
    expect(emailClient.sendEmail).toHaveBeenCalledTimes(1);
  });

  it('should handle scenario with no due reminders', async () => {
    vi.mocked(prisma.reminder.findMany).mockResolvedValue([]);
    vi.mocked(prisma.notification.findMany).mockResolvedValue([]);

    const result = await runNotificationJob();

    expect(result.created).toBe(0);
    expect(result.sent).toBe(0);
    expect(result.failed).toBe(0);
  });

  it('should handle email sending failures gracefully', async () => {
    const dueReminder = {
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
    };

    const createdNotification = {
      id: 'notification-1',
      reminderId: 'reminder-1',
      channel: NotificationChannel.EMAIL,
      status: NotificationStatus.PENDING,
      attempts: 0,
      sentAt: null,
      createdAt: now,
    };

    vi.mocked(prisma.reminder.findMany).mockResolvedValue([dueReminder]);
    vi.mocked(prisma.notification.findFirst).mockResolvedValue(null);
    vi.mocked(prisma.notification.create).mockResolvedValue(createdNotification);
    vi.mocked(prisma.notification.findMany).mockResolvedValue([
      { ...createdNotification, reminder: dueReminder },
    ]);
    vi.mocked(emailClient.sendEmail).mockRejectedValue(new Error('SMTP error'));
    vi.mocked(prisma.notification.update).mockResolvedValue({
      ...createdNotification,
      attempts: 1,
    });

    const result = await runNotificationJob();

    expect(result.created).toBe(1);
    expect(result.sent).toBe(0);
    expect(result.failed).toBe(1);
  });
});
