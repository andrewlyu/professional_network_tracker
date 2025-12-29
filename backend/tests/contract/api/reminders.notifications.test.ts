import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import request from 'supertest';
import express from 'express';
import { createApp } from '../../../src/api/app.js';

// Mock Prisma client
vi.mock('../../../src/lib/prisma.js', () => ({
  prisma: {
    reminder: {
      findFirst: vi.fn(),
    },
    notification: {
      findMany: vi.fn(),
    },
  },
}));

// Mock auth middleware to inject test user
vi.mock('../../../src/api/middleware/auth.js', () => ({
  authMiddleware: (req: any, _res: any, next: any) => {
    req.user = { id: 'test-user-id', email: 'test@example.com' };
    next();
  },
}));

import { prisma } from '../../../src/lib/prisma.js';
import { NotificationStatus, NotificationChannel } from '../../../src/models/types.js';

describe('GET /api/v1/reminders/:id/notifications', () => {
  let app: express.Application;
  const now = new Date();

  beforeEach(() => {
    app = createApp();
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.resetAllMocks();
  });

  it('should return notifications for a reminder', async () => {
    const mockReminder = {
      id: 'reminder-123',
      userId: 'test-user-id',
      contactId: 'contact-123',
      dueAt: now,
      note: 'Follow up',
      status: 'PENDING',
      createdAt: now,
      updatedAt: now,
      completedAt: null,
    };

    const mockNotifications = [
      {
        id: 'notification-1',
        reminderId: 'reminder-123',
        channel: NotificationChannel.EMAIL,
        status: NotificationStatus.SENT,
        attempts: 1,
        sentAt: now,
        createdAt: now,
      },
    ];

    vi.mocked(prisma.reminder.findFirst).mockResolvedValue(mockReminder);
    vi.mocked(prisma.notification.findMany).mockResolvedValue(mockNotifications);

    const response = await request(app)
      .get('/api/v1/reminders/reminder-123/notifications')
      .expect('Content-Type', /json/)
      .expect(200);

    expect(response.body).toHaveLength(1);
    expect(response.body[0]).toHaveProperty('id', 'notification-1');
    expect(response.body[0]).toHaveProperty('status', NotificationStatus.SENT);
  });

  it('should return 404 if reminder does not exist', async () => {
    vi.mocked(prisma.reminder.findFirst).mockResolvedValue(null);

    const response = await request(app)
      .get('/api/v1/reminders/non-existent/notifications')
      .expect('Content-Type', /json/)
      .expect(404);

    expect(response.body).toHaveProperty('error');
  });

  it('should return empty array if no notifications exist', async () => {
    const mockReminder = {
      id: 'reminder-123',
      userId: 'test-user-id',
      contactId: 'contact-123',
      dueAt: now,
      note: 'Follow up',
      status: 'PENDING',
      createdAt: now,
      updatedAt: now,
      completedAt: null,
    };

    vi.mocked(prisma.reminder.findFirst).mockResolvedValue(mockReminder);
    vi.mocked(prisma.notification.findMany).mockResolvedValue([]);

    const response = await request(app)
      .get('/api/v1/reminders/reminder-123/notifications')
      .expect('Content-Type', /json/)
      .expect(200);

    expect(response.body).toHaveLength(0);
  });

  it('should not return notifications for reminder belonging to another user', async () => {
    vi.mocked(prisma.reminder.findFirst).mockResolvedValue(null);

    const response = await request(app)
      .get('/api/v1/reminders/other-user-reminder/notifications')
      .expect('Content-Type', /json/)
      .expect(404);

    expect(response.body).toHaveProperty('error');
    expect(prisma.notification.findMany).not.toHaveBeenCalled();
  });
});
