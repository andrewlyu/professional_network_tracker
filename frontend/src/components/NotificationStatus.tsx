import { Notification, NotificationStatus as NotificationStatusType } from '../types';

interface NotificationStatusProps {
  notifications: Notification[];
}

export function NotificationStatus({ notifications }: NotificationStatusProps) {
  if (notifications.length === 0) {
    return (
      <div className="notification-status notification-status--none">
        <span className="status-indicator">○</span>
        <span className="status-text">No notifications sent</span>
      </div>
    );
  }

  const latestNotification = notifications[0];
  const statusConfig = getStatusConfig(latestNotification.status);

  return (
    <div className={`notification-status notification-status--${statusConfig.className}`}>
      <span className="status-indicator">{statusConfig.icon}</span>
      <span className="status-text">{statusConfig.text}</span>
      {latestNotification.sentAt && (
        <span className="status-time">
          {new Date(latestNotification.sentAt).toLocaleString()}
        </span>
      )}
      {latestNotification.attempts > 1 && (
        <span className="status-attempts">
          (Attempt {latestNotification.attempts})
        </span>
      )}
    </div>
  );
}

function getStatusConfig(status: NotificationStatusType): {
  icon: string;
  text: string;
  className: string;
} {
  switch (status) {
    case 'SENT':
      return {
        icon: '✓',
        text: 'Notification sent',
        className: 'sent',
      };
    case 'PENDING':
      return {
        icon: '⏳',
        text: 'Notification pending',
        className: 'pending',
      };
    case 'FAILED':
      return {
        icon: '✗',
        text: 'Notification failed',
        className: 'failed',
      };
    default:
      return {
        icon: '?',
        text: 'Unknown status',
        className: 'unknown',
      };
  }
}
