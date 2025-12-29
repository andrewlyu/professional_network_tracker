import { describe, it, expect, beforeEach, vi } from 'vitest';

// Mock dependencies
vi.mock('../../../src/lib/prisma.js', () => ({
  prisma: {
    notification: {
      findMany: vi.fn(),
      update: vi.fn(),
    },
    reminder: {
      findUnique: vi.fn(),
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
import { NotificationService } from '../../../src/services/notification.js';
import { NotificationStatus, NotificationChannel } from '../../../src/models/types.js';

describe('NotificationService.sendPending()', () => {
  let notificationService: NotificationService;
  const now = new Date();

  beforeEach(() => {
    notificationService = new NotificationService();
    vi.clearAllMocks();
  });

  it('should send pending notifications successfully', async () => {
    const pendingNotifications = [
      {
        id: 'notification-1',
        reminderId: 'reminder-1',
        channel: NotificationChannel.EMAIL,
        status: NotificationStatus.PENDING,
        attempts: 0,
        sentAt: null,
        createdAt: now,
        reminder: {
          id: 'reminder-1',
          userId: 'user-1',
          contactId: 'contact-1',
          dueAt: now,
          note: 'Follow up',
          status: 'PENDING',
          createdAt: now,
          updatedAt: now,
          completedAt: null,
          user: { id: 'user-1', email: 'user@example.com', name: 'Test User' },
        },
      },
    ];

    vi.mocked(prisma.notification.findMany).mockResolvedValue(pendingNotifications);
    vi.mocked(emailClient.sendEmail).mockResolvedValue({ success: true, messageId: 'msg-1' });
    vi.mocked(prisma.notification.update).mockResolvedValue({
      ...pendingNotifications[0],
      status: NotificationStatus.SENT,
      sentAt: now,
    });

    const result = await notificationService.sendPending();

    expect(result.sent).toBe(1);
    expect(result.failed).toBe(0);
    expect(emailClient.sendEmail).toHaveBeenCalledWith({
      to: 'user@example.com',
      subject: expect.stringContaining('Reminder'),
      html: expect.any(String),
    });
    expect(prisma.notification.update).toHaveBeenCalledWith({
      where: { id: 'notification-1' },
      data: {
        status: NotificationStatus.SENT,
        sentAt: expect.any(Date),
        attempts: 1,
      },
    });
  });

  it('should retry failed notifications up to max attempts', async () => {
    const failedNotification = {
      id: 'notification-1',
      reminderId: 'reminder-1',
      channel: NotificationChannel.EMAIL,
      status: NotificationStatus.PENDING,
      attempts: 2, // Already tried twice
      sentAt: null,
      createdAt: now,
      reminder: {
        id: 'reminder-1',
        userId: 'user-1',
        contactId: 'contact-1',
        dueAt: now,
        note: 'Follow up',
        status: 'PENDING',
        createdAt: now,
        updatedAt: now,
        completedAt: null,
        user: { id: 'user-1', email: 'user@example.com', name: 'Test User' },
      },
    };

    vi.mocked(prisma.notification.findMany).mockResolvedValue([failedNotification]);
    vi.mocked(emailClient.sendEmail).mockRejectedValue(new Error('Email failed'));
    vi.mocked(prisma.notification.update).mockResolvedValue({
      ...failedNotification,
      status: NotificationStatus.FAILED,
      attempts: 3,
    });

    const result = await notificationService.sendPending();

    expect(result.sent).toBe(0);
    expect(result.failed).toBe(1);
    expect(prisma.notification.update).toHaveBeenCalledWith({
      where: { id: 'notification-1' },
      data: {
        status: NotificationStatus.FAILED,
        attempts: 3,
      },
    });
  });

  it('should mark as failed after max retries', async () => {
    const maxRetriesNotification = {
      id: 'notification-1',
      reminderId: 'reminder-1',
      channel: NotificationChannel.EMAIL,
      status: NotificationStatus.PENDING,
      attempts: 2, // Will be third attempt
      sentAt: null,
      createdAt: now,
      reminder: {
        id: 'reminder-1',
        userId: 'user-1',
        contactId: 'contact-1',
        dueAt: now,
        note: 'Follow up',
        status: 'PENDING',
        createdAt: now,
        updatedAt: now,
        completedAt: null,
        user: { id: 'user-1', email: 'user@example.com', name: 'Test User' },
      },
    };

    vi.mocked(prisma.notification.findMany).mockResolvedValue([maxRetriesNotification]);
    vi.mocked(emailClient.sendEmail).mockRejectedValue(new Error('Email failed'));
    vi.mocked(prisma.notification.update).mockResolvedValue({
      ...maxRetriesNotification,
      status: NotificationStatus.FAILED,
      attempts: 3,
    });

    await notificationService.sendPending();

    expect(prisma.notification.update).toHaveBeenCalledWith({
      where: { id: 'notification-1' },
      data: {
        status: NotificationStatus.FAILED,
        attempts: 3,
      },
    });
  });

  it('should return 0 when no pending notifications exist', async () => {
    vi.mocked(prisma.notification.findMany).mockResolvedValue([]);

    const result = await notificationService.sendPending();

    expect(result.sent).toBe(0);
    expect(result.failed).toBe(0);
    expect(emailClient.sendEmail).not.toHaveBeenCalled();
  });

  it('should only find pending notifications with less than max attempts', async () => {
    await notificationService.sendPending();

    expect(prisma.notification.findMany).toHaveBeenCalledWith({
      where: {
        status: NotificationStatus.PENDING,
        attempts: { lt: 3 },
      },
      include: {
        reminder: {
          include: {
            user: true,
          },
        },
      },
    });
  });
});
