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

describe('DELETE /api/v1/reminders/:id', () => {
  let app: express.Application;
  const now = new Date();

  beforeEach(() => {
    app = createApp();
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.resetAllMocks();
  });

  it('should soft delete a reminder', async () => {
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

    vi.mocked(prisma.reminder.findFirst).mockResolvedValue(existingReminder);
    vi.mocked(prisma.reminder.update).mockResolvedValue({
      ...existingReminder,
      status: 'DELETED',
    });

    await request(app)
      .delete('/api/v1/reminders/reminder-123')
      .expect(204);

    expect(prisma.reminder.update).toHaveBeenCalledWith({
      where: { id: 'reminder-123' },
      data: { status: 'DELETED' },
    });
  });

  it('should return 404 for non-existent reminder', async () => {
    vi.mocked(prisma.reminder.findFirst).mockResolvedValue(null);

    const response = await request(app)
      .delete('/api/v1/reminders/non-existent')
      .expect(404);

    expect(response.body.error).toBe('Reminder not found');
    expect(prisma.reminder.update).not.toHaveBeenCalled();
  });

  it('should not delete reminder belonging to another user', async () => {
    vi.mocked(prisma.reminder.findFirst).mockResolvedValue(null);

    const response = await request(app)
      .delete('/api/v1/reminders/other-user-reminder')
      .expect(404);

    expect(response.body.error).toBe('Reminder not found');
  });
});
