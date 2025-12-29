import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import request from 'supertest';
import express from 'express';
import { createApp } from '../../../src/api/app.js';

// Mock Prisma client
vi.mock('../../../src/lib/prisma.js', () => ({
  prisma: {
    reminder: {
      findUnique: vi.fn(),
      findFirst: vi.fn(),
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

describe('GET /api/v1/reminders/:id', () => {
  let app: express.Application;

  beforeEach(() => {
    app = createApp();
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.resetAllMocks();
  });

  it('should return a reminder by id', async () => {
    const mockReminder = {
      id: 'reminder-123',
      userId: 'test-user-id',
      contactId: 'contact-123',
      dueAt: new Date('2025-01-15T10:00:00Z'),
      note: 'Follow up with John',
      status: 'PENDING',
      createdAt: new Date('2025-01-01T10:00:00Z'),
      updatedAt: new Date('2025-01-01T10:00:00Z'),
      completedAt: null,
    };

    vi.mocked(prisma.reminder.findFirst).mockResolvedValue(mockReminder);

    const response = await request(app)
      .get('/api/v1/reminders/reminder-123')
      .expect('Content-Type', /json/)
      .expect(200);

    expect(response.body).toHaveProperty('id', 'reminder-123');
    expect(response.body).toHaveProperty('contactId', 'contact-123');
    expect(response.body).toHaveProperty('note', 'Follow up with John');
    expect(response.body).toHaveProperty('status', 'PENDING');
    expect(prisma.reminder.findFirst).toHaveBeenCalledWith({
      where: {
        id: 'reminder-123',
        userId: 'test-user-id',
      },
    });
  });

  it('should return 404 for non-existent reminder', async () => {
    vi.mocked(prisma.reminder.findFirst).mockResolvedValue(null);

    const response = await request(app)
      .get('/api/v1/reminders/non-existent-id')
      .expect('Content-Type', /json/)
      .expect(404);

    expect(response.body).toHaveProperty('error');
    expect(response.body.error).toBe('Reminder not found');
  });

  it('should not return reminder belonging to another user', async () => {
    // The findFirst mock returns null because it filters by userId
    vi.mocked(prisma.reminder.findFirst).mockResolvedValue(null);

    const response = await request(app)
      .get('/api/v1/reminders/other-user-reminder')
      .expect('Content-Type', /json/)
      .expect(404);

    expect(response.body).toHaveProperty('error');
    expect(prisma.reminder.findFirst).toHaveBeenCalledWith({
      where: {
        id: 'other-user-reminder',
        userId: 'test-user-id',
      },
    });
  });

  it('should include isOverdue flag for past due reminders', async () => {
    const pastDate = new Date(Date.now() - 86400000); // Yesterday
    const mockReminder = {
      id: 'reminder-overdue',
      userId: 'test-user-id',
      contactId: 'contact-123',
      dueAt: pastDate,
      note: 'Overdue reminder',
      status: 'PENDING',
      createdAt: new Date('2025-01-01T10:00:00Z'),
      updatedAt: new Date('2025-01-01T10:00:00Z'),
      completedAt: null,
    };

    vi.mocked(prisma.reminder.findFirst).mockResolvedValue(mockReminder);

    const response = await request(app)
      .get('/api/v1/reminders/reminder-overdue')
      .expect('Content-Type', /json/)
      .expect(200);

    expect(response.body).toHaveProperty('id', 'reminder-overdue');
    expect(response.body).toHaveProperty('isOverdue', true);
  });

  it('should handle database errors gracefully', async () => {
    vi.mocked(prisma.reminder.findFirst).mockRejectedValue(new Error('Database error'));

    const response = await request(app)
      .get('/api/v1/reminders/reminder-123')
      .expect('Content-Type', /json/)
      .expect(500);

    expect(response.body).toHaveProperty('error');
  });
});
