import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import request from 'supertest';
import express from 'express';
import { createApp } from '../../../src/api/app.js';

// Mock Prisma client
vi.mock('../../../src/lib/prisma.js', () => ({
  prisma: {
    reminder: {
      create: vi.fn(),
      findUnique: vi.fn(),
    },
    user: {
      findUnique: vi.fn(),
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

describe('POST /api/v1/reminders', () => {
  let app: express.Application;

  beforeEach(() => {
    app = createApp();
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.resetAllMocks();
  });

  it('should create a reminder with valid input', async () => {
    const futureDate = new Date(Date.now() + 86400000 * 3).toISOString(); // 3 days from now
    const createInput = {
      contactId: 'contact-123',
      dueAt: futureDate,
      note: 'Follow up on project discussion',
    };

    const mockReminder = {
      id: 'reminder-123',
      userId: 'test-user-id',
      contactId: 'contact-123',
      dueAt: new Date(futureDate),
      note: 'Follow up on project discussion',
      status: 'PENDING',
      createdAt: new Date(),
      updatedAt: new Date(),
      completedAt: null,
    };

    vi.mocked(prisma.reminder.create).mockResolvedValue(mockReminder);

    const response = await request(app)
      .post('/api/v1/reminders')
      .send(createInput)
      .expect('Content-Type', /json/)
      .expect(201);

    expect(response.body).toHaveProperty('id', 'reminder-123');
    expect(response.body).toHaveProperty('contactId', 'contact-123');
    expect(response.body).toHaveProperty('note', 'Follow up on project discussion');
    expect(response.body).toHaveProperty('status', 'PENDING');
    expect(prisma.reminder.create).toHaveBeenCalledTimes(1);
  });

  it('should create a reminder with default due date if not provided', async () => {
    const createInput = {
      contactId: 'contact-456',
    };

    const mockReminder = {
      id: 'reminder-456',
      userId: 'test-user-id',
      contactId: 'contact-456',
      dueAt: new Date(Date.now() + 86400000 * 3), // Default 3 days
      note: null,
      status: 'PENDING',
      createdAt: new Date(),
      updatedAt: new Date(),
      completedAt: null,
    };

    vi.mocked(prisma.reminder.create).mockResolvedValue(mockReminder);

    const response = await request(app)
      .post('/api/v1/reminders')
      .send(createInput)
      .expect('Content-Type', /json/)
      .expect(201);

    expect(response.body).toHaveProperty('id', 'reminder-456');
    expect(response.body).toHaveProperty('contactId', 'contact-456');
    expect(response.body).toHaveProperty('status', 'PENDING');
    expect(prisma.reminder.create).toHaveBeenCalledTimes(1);
  });

  it('should reject reminder with past due date', async () => {
    const pastDate = new Date(Date.now() - 86400000).toISOString(); // Yesterday
    const createInput = {
      contactId: 'contact-123',
      dueAt: pastDate,
    };

    const response = await request(app)
      .post('/api/v1/reminders')
      .send(createInput)
      .expect('Content-Type', /json/)
      .expect(400);

    expect(response.body).toHaveProperty('error');
    expect(prisma.reminder.create).not.toHaveBeenCalled();
  });

  it('should reject reminder without contactId', async () => {
    const createInput = {
      dueAt: new Date(Date.now() + 86400000).toISOString(),
    };

    const response = await request(app)
      .post('/api/v1/reminders')
      .send(createInput)
      .expect('Content-Type', /json/)
      .expect(400);

    expect(response.body).toHaveProperty('error');
    expect(prisma.reminder.create).not.toHaveBeenCalled();
  });

  it('should reject reminder with note exceeding max length', async () => {
    const createInput = {
      contactId: 'contact-123',
      note: 'a'.repeat(1001), // Exceeds 1000 character limit
    };

    const response = await request(app)
      .post('/api/v1/reminders')
      .send(createInput)
      .expect('Content-Type', /json/)
      .expect(400);

    expect(response.body).toHaveProperty('error');
    expect(prisma.reminder.create).not.toHaveBeenCalled();
  });

  it('should handle database errors gracefully', async () => {
    const futureDate = new Date(Date.now() + 86400000).toISOString();
    const createInput = {
      contactId: 'contact-123',
      dueAt: futureDate,
    };

    vi.mocked(prisma.reminder.create).mockRejectedValue(new Error('Database error'));

    const response = await request(app)
      .post('/api/v1/reminders')
      .send(createInput)
      .expect('Content-Type', /json/)
      .expect(500);

    expect(response.body).toHaveProperty('error');
  });
});
