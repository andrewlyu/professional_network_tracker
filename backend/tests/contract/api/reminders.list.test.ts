import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import request from 'supertest';
import express from 'express';
import { createApp } from '../../../src/api/app.js';

// Mock Prisma client
vi.mock('../../../src/lib/prisma.js', () => ({
  prisma: {
    reminder: {
      findMany: vi.fn(),
    },
  },
}));

// Mock auth middleware
vi.mock('../../../src/api/middleware/auth.js', () => ({
  authMiddleware: (req: any, _res: any, next: any) => {
    req.user = { id: 'test-user-id', email: 'test@example.com' };
    next();
  },
}));

import { prisma } from '../../../src/lib/prisma.js';

describe('GET /api/v1/reminders', () => {
  let app: express.Application;
  const now = new Date();

  beforeEach(() => {
    app = createApp();
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.resetAllMocks();
  });

  it('should return list of reminders', async () => {
    const mockReminders = [
      {
        id: 'reminder-1',
        userId: 'test-user-id',
        contactId: 'contact-1',
        dueAt: new Date(now.getTime() + 86400000),
        note: 'Reminder 1',
        status: 'PENDING',
        createdAt: now,
        updatedAt: now,
        completedAt: null,
      },
      {
        id: 'reminder-2',
        userId: 'test-user-id',
        contactId: 'contact-2',
        dueAt: new Date(now.getTime() + 172800000),
        note: 'Reminder 2',
        status: 'PENDING',
        createdAt: now,
        updatedAt: now,
        completedAt: null,
      },
    ];

    vi.mocked(prisma.reminder.findMany).mockResolvedValue(mockReminders);

    const response = await request(app)
      .get('/api/v1/reminders')
      .expect('Content-Type', /json/)
      .expect(200);

    expect(response.body.data).toHaveLength(2);
    expect(response.body.meta.total).toBe(2);
    expect(response.body.meta.overdueCount).toBe(0);
  });

  it('should filter reminders by status', async () => {
    vi.mocked(prisma.reminder.findMany).mockResolvedValue([]);

    await request(app)
      .get('/api/v1/reminders?status=COMPLETED')
      .expect(200);

    expect(prisma.reminder.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          status: 'COMPLETED',
        }),
      })
    );
  });

  it('should count overdue reminders correctly', async () => {
    const mockReminders = [
      {
        id: 'reminder-1',
        userId: 'test-user-id',
        contactId: 'contact-1',
        dueAt: new Date(now.getTime() - 86400000), // Past due
        note: 'Overdue',
        status: 'PENDING',
        createdAt: now,
        updatedAt: now,
        completedAt: null,
      },
      {
        id: 'reminder-2',
        userId: 'test-user-id',
        contactId: 'contact-2',
        dueAt: new Date(now.getTime() + 86400000), // Not due
        note: 'Not overdue',
        status: 'PENDING',
        createdAt: now,
        updatedAt: now,
        completedAt: null,
      },
    ];

    vi.mocked(prisma.reminder.findMany).mockResolvedValue(mockReminders);

    const response = await request(app)
      .get('/api/v1/reminders')
      .expect(200);

    expect(response.body.meta.overdueCount).toBe(1);
  });

  it('should support pagination with limit and offset', async () => {
    vi.mocked(prisma.reminder.findMany).mockResolvedValue([]);

    await request(app)
      .get('/api/v1/reminders?limit=10&offset=20')
      .expect(200);

    expect(prisma.reminder.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        take: 10,
        skip: 20,
      })
    );
  });
});
