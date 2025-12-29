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

describe('PATCH /api/v1/reminders/:id', () => {
  let app: express.Application;
  const now = new Date();

  beforeEach(() => {
    app = createApp();
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.resetAllMocks();
  });

  it('should update a reminder', async () => {
    const existingReminder = {
      id: 'reminder-123',
      userId: 'test-user-id',
      contactId: 'contact-123',
      dueAt: new Date(now.getTime() + 86400000),
      note: 'Original note',
      status: 'PENDING',
      createdAt: now,
      updatedAt: now,
      completedAt: null,
    };

    const updatedReminder = {
      ...existingReminder,
      note: 'Updated note',
      updatedAt: new Date(),
    };

    vi.mocked(prisma.reminder.findFirst).mockResolvedValue(existingReminder);
    vi.mocked(prisma.reminder.update).mockResolvedValue(updatedReminder);

    const response = await request(app)
      .patch('/api/v1/reminders/reminder-123')
      .send({ note: 'Updated note' })
      .expect('Content-Type', /json/)
      .expect(200);

    expect(response.body.note).toBe('Updated note');
    expect(prisma.reminder.update).toHaveBeenCalled();
  });

  it('should update due date', async () => {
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

    const newDueDate = new Date(now.getTime() + 172800000); // 2 days from now
    const updatedReminder = {
      ...existingReminder,
      dueAt: newDueDate,
      updatedAt: new Date(),
    };

    vi.mocked(prisma.reminder.findFirst).mockResolvedValue(existingReminder);
    vi.mocked(prisma.reminder.update).mockResolvedValue(updatedReminder);

    const response = await request(app)
      .patch('/api/v1/reminders/reminder-123')
      .send({ dueAt: newDueDate.toISOString() })
      .expect(200);

    expect(prisma.reminder.update).toHaveBeenCalled();
  });

  it('should return 404 for non-existent reminder', async () => {
    vi.mocked(prisma.reminder.findFirst).mockResolvedValue(null);

    const response = await request(app)
      .patch('/api/v1/reminders/non-existent')
      .send({ note: 'Updated' })
      .expect(404);

    expect(response.body.error).toBe('Reminder not found');
  });

  it('should reject past due date', async () => {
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

    const pastDate = new Date(now.getTime() - 86400000);
    const response = await request(app)
      .patch('/api/v1/reminders/reminder-123')
      .send({ dueAt: pastDate.toISOString() })
      .expect(400);

    expect(response.body.message).toContain('future');
  });
});
