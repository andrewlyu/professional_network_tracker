import { describe, it, expect, beforeEach, vi } from 'vitest';

// Mock Prisma client before importing service
vi.mock('../../../src/lib/prisma.js', () => ({
  prisma: {
    reminder: {
      create: vi.fn(),
      findUnique: vi.fn(),
    },
  },
}));

import { prisma } from '../../../src/lib/prisma.js';
import { ReminderService } from '../../../src/services/reminder.js';

describe('ReminderService.create()', () => {
  let reminderService: ReminderService;

  beforeEach(() => {
    reminderService = new ReminderService();
    vi.clearAllMocks();
  });

  it('should create a reminder with all fields', async () => {
    const userId = 'user-123';
    const futureDate = new Date(Date.now() + 86400000 * 3);
    const input = {
      contactId: 'contact-123',
      dueAt: futureDate.toISOString(),
      note: 'Follow up on project',
    };

    const mockReminder = {
      id: 'reminder-123',
      userId,
      contactId: input.contactId,
      dueAt: futureDate,
      note: input.note,
      status: 'PENDING',
      createdAt: new Date(),
      updatedAt: new Date(),
      completedAt: null,
    };

    vi.mocked(prisma.reminder.create).mockResolvedValue(mockReminder);

    const result = await reminderService.create(userId, input);

    expect(result).toEqual(mockReminder);
    expect(prisma.reminder.create).toHaveBeenCalledWith({
      data: {
        userId,
        contactId: input.contactId,
        dueAt: expect.any(Date),
        note: input.note,
        status: 'PENDING',
      },
    });
  });

  it('should create a reminder with default due date if not provided', async () => {
    const userId = 'user-123';
    const input = {
      contactId: 'contact-456',
    };

    const mockReminder = {
      id: 'reminder-456',
      userId,
      contactId: input.contactId,
      dueAt: new Date(Date.now() + 86400000 * 3),
      note: null,
      status: 'PENDING',
      createdAt: new Date(),
      updatedAt: new Date(),
      completedAt: null,
    };

    vi.mocked(prisma.reminder.create).mockResolvedValue(mockReminder);

    const result = await reminderService.create(userId, input);

    expect(result).toBeDefined();
    expect(prisma.reminder.create).toHaveBeenCalledWith({
      data: {
        userId,
        contactId: input.contactId,
        dueAt: expect.any(Date),
        note: undefined,
        status: 'PENDING',
      },
    });

    // Verify the default date is approximately 3 days from now
    const callArg = vi.mocked(prisma.reminder.create).mock.calls[0][0];
    const dueAtTime = new Date(callArg.data.dueAt).getTime();
    const threeDaysFromNow = Date.now() + 86400000 * 3;
    expect(Math.abs(dueAtTime - threeDaysFromNow)).toBeLessThan(1000);
  });

  it('should throw error for past due date', async () => {
    const userId = 'user-123';
    const pastDate = new Date(Date.now() - 86400000);
    const input = {
      contactId: 'contact-123',
      dueAt: pastDate.toISOString(),
    };

    await expect(reminderService.create(userId, input)).rejects.toThrow(
      'Due date must be in the future'
    );
    expect(prisma.reminder.create).not.toHaveBeenCalled();
  });

  it('should throw error for note exceeding max length', async () => {
    const userId = 'user-123';
    const input = {
      contactId: 'contact-123',
      note: 'a'.repeat(1001),
    };

    await expect(reminderService.create(userId, input)).rejects.toThrow(
      'Note must not exceed 1000 characters'
    );
    expect(prisma.reminder.create).not.toHaveBeenCalled();
  });

  it('should throw error for empty contactId', async () => {
    const userId = 'user-123';
    const input = {
      contactId: '',
    };

    await expect(reminderService.create(userId, input)).rejects.toThrow(
      'Contact ID is required'
    );
    expect(prisma.reminder.create).not.toHaveBeenCalled();
  });

  it('should allow note at exactly max length', async () => {
    const userId = 'user-123';
    const input = {
      contactId: 'contact-123',
      note: 'a'.repeat(1000), // Exactly at limit
    };

    const mockReminder = {
      id: 'reminder-789',
      userId,
      contactId: input.contactId,
      dueAt: new Date(Date.now() + 86400000 * 3),
      note: input.note,
      status: 'PENDING',
      createdAt: new Date(),
      updatedAt: new Date(),
      completedAt: null,
    };

    vi.mocked(prisma.reminder.create).mockResolvedValue(mockReminder);

    const result = await reminderService.create(userId, input);

    expect(result).toBeDefined();
    expect(prisma.reminder.create).toHaveBeenCalled();
  });
});
