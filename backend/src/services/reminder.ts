import { prisma } from '../lib/prisma.js';
import { getDefaultDueDate, isInFuture } from '../lib/date.js';
import { ReminderStatus } from '../models/types.js';

export interface CreateReminderInput {
  contactId: string;
  dueAt?: string;
  note?: string;
}

export interface UpdateReminderInput {
  dueAt?: string;
  note?: string;
}

export class ReminderService {
  async create(userId: string, input: CreateReminderInput) {
    // Validate contactId
    if (!input.contactId || input.contactId.trim().length === 0) {
      throw new Error('Contact ID is required');
    }

    // Validate note length
    if (input.note && input.note.length > 1000) {
      throw new Error('Note must not exceed 1000 characters');
    }

    // Determine due date
    const dueAt = input.dueAt ? new Date(input.dueAt) : getDefaultDueDate();

    // Validate due date is in the future
    if (!isInFuture(dueAt)) {
      throw new Error('Due date must be in the future');
    }

    const reminder = await prisma.reminder.create({
      data: {
        userId,
        contactId: input.contactId.trim(),
        dueAt,
        note: input.note,
        status: ReminderStatus.PENDING,
      },
    });

    return reminder;
  }

  async getById(userId: string, reminderId: string) {
    const reminder = await prisma.reminder.findFirst({
      where: {
        id: reminderId,
        userId,
      },
    });

    if (!reminder) {
      return null;
    }

    // Add isOverdue flag for pending reminders with past due date
    const isOverdue =
      reminder.status === ReminderStatus.PENDING && !isInFuture(reminder.dueAt);

    return {
      ...reminder,
      isOverdue,
    };
  }

  async list(userId: string, options?: { status?: string; limit?: number; offset?: number }) {
    const where: Record<string, unknown> = { userId };

    if (options?.status) {
      where.status = options.status;
    }

    const reminders = await prisma.reminder.findMany({
      where,
      orderBy: { dueAt: 'asc' },
      take: options?.limit,
      skip: options?.offset,
    });

    // Add isOverdue flag to each reminder
    return reminders.map((reminder) => ({
      ...reminder,
      isOverdue:
        reminder.status === ReminderStatus.PENDING && !isInFuture(reminder.dueAt),
    }));
  }

  async update(userId: string, reminderId: string, input: UpdateReminderInput) {
    // Verify the reminder belongs to the user
    const existing = await prisma.reminder.findFirst({
      where: { id: reminderId, userId },
    });

    if (!existing) {
      throw new Error('Reminder not found');
    }

    // Validate note length if provided
    if (input.note && input.note.length > 1000) {
      throw new Error('Note must not exceed 1000 characters');
    }

    // Validate due date if provided
    if (input.dueAt) {
      const dueAt = new Date(input.dueAt);
      if (!isInFuture(dueAt)) {
        throw new Error('Due date must be in the future');
      }
    }

    const data: Record<string, unknown> = {};
    if (input.dueAt !== undefined) {
      data.dueAt = new Date(input.dueAt);
    }
    if (input.note !== undefined) {
      data.note = input.note;
    }

    const reminder = await prisma.reminder.update({
      where: { id: reminderId },
      data,
    });

    return {
      ...reminder,
      isOverdue:
        reminder.status === ReminderStatus.PENDING && !isInFuture(reminder.dueAt),
    };
  }

  async complete(userId: string, reminderId: string) {
    const existing = await prisma.reminder.findFirst({
      where: { id: reminderId, userId },
    });

    if (!existing) {
      throw new Error('Reminder not found');
    }

    const reminder = await prisma.reminder.update({
      where: { id: reminderId },
      data: {
        status: ReminderStatus.COMPLETED,
        completedAt: new Date(),
      },
    });

    return { ...reminder, isOverdue: false };
  }

  async delete(userId: string, reminderId: string) {
    const existing = await prisma.reminder.findFirst({
      where: { id: reminderId, userId },
    });

    if (!existing) {
      throw new Error('Reminder not found');
    }

    // Soft delete by changing status
    await prisma.reminder.update({
      where: { id: reminderId },
      data: { status: ReminderStatus.DELETED },
    });

    return { success: true };
  }

  async export(userId: string) {
    const reminders = await this.list(userId, { status: ReminderStatus.PENDING });
    return {
      exportedAt: new Date().toISOString(),
      reminders,
    };
  }
}
