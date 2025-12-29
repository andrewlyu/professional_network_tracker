import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import request from 'supertest';
import express from 'express';
import { createApp } from '../../../src/api/app.js';

// Mock Prisma client
vi.mock('../../../src/lib/prisma.js', () => ({
  prisma: {
    reminder: {
      findFirst: vi.fn(),
      update: vi.fn(),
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

describe('POST /api/v1/reminders/:id/complete', () => {
  let app: express.Application;
  const now = new Date();

  beforeEach(() => {
    app = createApp();
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.resetAllMocks();
  });

  it('should mark a reminder as complete', async () => {
    const existingReminder = {
      id: 'reminder-123',
      userId: 'test-user-id',
      contactId: 'contact-123',
      dueAt: new Date(now.getTime() + 86400000),
      note: 'Note',
      status: 'PENDING',
      createdAt: now,
      updatedAt: now,
      completedAt: null,
    };

    const completedReminder = {
      ...existingReminder,
      status: 'COMPLETED',
      completedAt: new Date(),
      updatedAt: new Date(),
    };

    vi.mocked(prisma.reminder.findFirst).mockResolvedValue(existingReminder);
    vi.mocked(prisma.reminder.update).mockResolvedValue(completedReminder);

    const response = await request(app)
      .post('/api/v1/reminders/reminder-123/complete')
      .expect('Content-Type', /json/)
      .expect(200);

    expect(response.body.status).toBe('COMPLETED');
    expect(response.body.completedAt).toBeDefined();
    expect(prisma.reminder.update).toHaveBeenCalledWith({
      where: { id: 'reminder-123' },
      data: expect.objectContaining({
        status: 'COMPLETED',
        completedAt: expect.any(Date),
      }),
    });
  });

  it('should return 404 for non-existent reminder', async () => {
    vi.mocked(prisma.reminder.findFirst).mockResolvedValue(null);

    const response = await request(app)
      .post('/api/v1/reminders/non-existent/complete')
      .expect(404);

    expect(response.body.error).toBe('Reminder not found');
    expect(prisma.reminder.update).not.toHaveBeenCalled();
  });

  it('should set isOverdue to false for completed reminders', async () => {
    const overdueReminder = {
      id: 'reminder-123',
      userId: 'test-user-id',
      contactId: 'contact-123',
      dueAt: new Date(now.getTime() - 86400000), // Past due
      note: 'Overdue note',
      status: 'PENDING',
      createdAt: now,
      updatedAt: now,
      completedAt: null,
    };

    const completedReminder = {
      ...overdueReminder,
      status: 'COMPLETED',
      completedAt: new Date(),
      updatedAt: new Date(),
    };

    vi.mocked(prisma.reminder.findFirst).mockResolvedValue(overdueReminder);
    vi.mocked(prisma.reminder.update).mockResolvedValue(completedReminder);

    const response = await request(app)
      .post('/api/v1/reminders/reminder-123/complete')
      .expect(200);

    expect(response.body.isOverdue).toBe(false);
  });
});
