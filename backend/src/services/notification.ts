import { prisma } from '../lib/prisma.js';
import { emailClient } from '../lib/email.js';
import { NotificationStatus, NotificationChannel, ReminderStatus } from '../models/types.js';
import { generateReminderEmail } from '../lib/emailTemplates.js';

const MAX_ATTEMPTS = 3;

export class NotificationService {
  async createForDueReminders(): Promise<number> {
    // Find all pending reminders that are due
    const dueReminders = await prisma.reminder.findMany({
      where: {
        status: ReminderStatus.PENDING,
        dueAt: {
          lte: new Date(),
        },
      },
      include: {
        user: true,
      },
    });

    let created = 0;

    for (const reminder of dueReminders) {
      // Check if notification already exists for this reminder
      const existingNotification = await prisma.notification.findFirst({
        where: {
          reminderId: reminder.id,
        },
      });

      if (!existingNotification) {
        await prisma.notification.create({
          data: {
            reminderId: reminder.id,
            channel: NotificationChannel.EMAIL,
            status: NotificationStatus.PENDING,
            attempts: 0,
          },
        });
        created++;
      }
    }

    return created;
  }

  async sendPending(): Promise<{ sent: number; failed: number }> {
    // Find pending notifications that haven't exceeded max attempts
    const pendingNotifications = await prisma.notification.findMany({
      where: {
        status: NotificationStatus.PENDING,
        attempts: { lt: MAX_ATTEMPTS },
      },
      include: {
        reminder: {
          include: {
            user: true,
          },
        },
      },
    });

    let sent = 0;
    let failed = 0;

    for (const notification of pendingNotifications) {
      const { reminder } = notification;
      const user = reminder.user;

      try {
        // Generate email content
        const emailContent = generateReminderEmail({
          userName: user.name || 'User',
          reminderNote: reminder.note || 'No note provided',
          dueAt: reminder.dueAt,
          contactId: reminder.contactId,
        });

        // Send email
        await emailClient.sendEmail({
          to: user.email,
          subject: emailContent.subject,
          html: emailContent.html,
        });

        // Mark as sent
        await prisma.notification.update({
          where: { id: notification.id },
          data: {
            status: NotificationStatus.SENT,
            sentAt: new Date(),
            attempts: notification.attempts + 1,
          },
        });

        sent++;
      } catch (error) {
        console.error(`Failed to send notification ${notification.id}:`, error);

        const newAttempts = notification.attempts + 1;
        const newStatus =
          newAttempts >= MAX_ATTEMPTS ? NotificationStatus.FAILED : NotificationStatus.PENDING;

        await prisma.notification.update({
          where: { id: notification.id },
          data: {
            status: newStatus,
            attempts: newAttempts,
          },
        });

        failed++;
      }
    }

    return { sent, failed };
  }

  async getByReminderId(reminderId: string) {
    return prisma.notification.findMany({
      where: { reminderId },
      orderBy: { createdAt: 'desc' },
    });
  }
}
