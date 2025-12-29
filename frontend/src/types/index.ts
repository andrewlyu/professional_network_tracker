// Reminder status values
export const ReminderStatus = {
  PENDING: 'PENDING',
  COMPLETED: 'COMPLETED',
  DELETED: 'DELETED',
} as const;

export type ReminderStatus = (typeof ReminderStatus)[keyof typeof ReminderStatus];

// Notification status values
export const NotificationStatus = {
  PENDING: 'PENDING',
  SENT: 'SENT',
  FAILED: 'FAILED',
} as const;

export type NotificationStatus = (typeof NotificationStatus)[keyof typeof NotificationStatus];

// Notification channel values
export const NotificationChannel = {
  EMAIL: 'EMAIL',
} as const;

export type NotificationChannel = (typeof NotificationChannel)[keyof typeof NotificationChannel];

// Contact summary (minimal info for display)
export interface ContactSummary {
  id: string;
  name: string;
  email?: string;
}

// Reminder entity
export interface Reminder {
  id: string;
  userId: string;
  contactId: string | null;
  contact?: ContactSummary | null;
  dueAt: string; // ISO date string
  note: string | null;
  status: ReminderStatus;
  isOverdue?: boolean;
  createdAt: string;
  updatedAt: string;
  completedAt: string | null;
}

// Notification entity
export interface Notification {
  id: string;
  reminderId: string;
  channel: NotificationChannel;
  status: NotificationStatus;
  attempts: number;
  sentAt: string | null;
  createdAt: string;
}

// API request/response types
export interface CreateReminderInput {
  contactId: string;
  dueAt?: string;
  note?: string;
}

export interface UpdateReminderInput {
  dueAt?: string;
  note?: string;
}

export interface ReminderListResponse {
  data: Reminder[];
  meta: {
    total: number;
    overdueCount: number;
  };
}

export interface ExportRemindersResponse {
  exportedAt: string;
  reminders: Reminder[];
}

// Error response
export interface ApiErrorResponse {
  error: string;
  message: string;
  details?: Record<string, unknown>;
}
