// Type definitions for database models
// These provide type safety since SQLite doesn't support native enums

export const ReminderStatus = {
  PENDING: 'PENDING',
  COMPLETED: 'COMPLETED',
  DELETED: 'DELETED',
} as const;

export type ReminderStatus = (typeof ReminderStatus)[keyof typeof ReminderStatus];

export const NotificationChannel = {
  EMAIL: 'EMAIL',
} as const;

export type NotificationChannel = (typeof NotificationChannel)[keyof typeof NotificationChannel];

export const NotificationStatus = {
  PENDING: 'PENDING',
  SENT: 'SENT',
  FAILED: 'FAILED',
} as const;

export type NotificationStatus = (typeof NotificationStatus)[keyof typeof NotificationStatus];

// Re-export Prisma types with our enum types
export type { User, Reminder, Notification } from '@prisma/client';
