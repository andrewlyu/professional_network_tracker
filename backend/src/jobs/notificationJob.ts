import cron from 'node-cron';
import { NotificationService } from '../services/notification.js';

const notificationService = new NotificationService();

export async function runNotificationJob(): Promise<{
  created: number;
  sent: number;
  failed: number;
}> {
  console.log('[NotificationJob] Starting notification job...');

  // Step 1: Create notifications for due reminders
  const created = await notificationService.createForDueReminders();
  console.log(`[NotificationJob] Created ${created} new notifications`);

  // Step 2: Send pending notifications
  const { sent, failed } = await notificationService.sendPending();
  console.log(`[NotificationJob] Sent: ${sent}, Failed: ${failed}`);

  return { created, sent, failed };
}

export function scheduleNotificationJob(): cron.ScheduledTask {
  // Run every minute
  const task = cron.schedule('* * * * *', async () => {
    try {
      await runNotificationJob();
    } catch (error) {
      console.error('[NotificationJob] Error running notification job:', error);
    }
  });

  console.log('[NotificationJob] Scheduled to run every minute');
  return task;
}
