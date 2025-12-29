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

describe('GET /api/v1/reminders/export', () => {
  let app: express.Application;
  const now = new Date();

  beforeEach(() => {
    app = createApp();
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.resetAllMocks();
  });

  it('should export pending reminders', async () => {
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
    ];

    vi.mocked(prisma.reminder.findMany).mockResolvedValue(mockReminders);

    const response = await request(app)
      .get('/api/v1/reminders/export')
      .expect('Content-Type', /json/)
      .expect(200);

    expect(response.body).toHaveProperty('exportedAt');
    expect(response.body).toHaveProperty('reminders');
    expect(response.body.reminders).toHaveLength(1);
  });

  it('should return empty array if no pending reminders', async () => {
    vi.mocked(prisma.reminder.findMany).mockResolvedValue([]);

    const response = await request(app)
      .get('/api/v1/reminders/export')
      .expect(200);

    expect(response.body.reminders).toHaveLength(0);
    expect(response.body.exportedAt).toBeDefined();
  });

  it('should include exportedAt timestamp', async () => {
    vi.mocked(prisma.reminder.findMany).mockResolvedValue([]);

    const response = await request(app)
      .get('/api/v1/reminders/export')
      .expect(200);

    const exportedAt = new Date(response.body.exportedAt);
    expect(exportedAt.getTime()).toBeGreaterThan(Date.now() - 5000);
  });
});
