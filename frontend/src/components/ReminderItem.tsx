import { Reminder, ReminderStatus } from '../types';
import { useCompleteReminder } from '../hooks/useCompleteReminder';
import { useDeleteReminder } from '../hooks/useDeleteReminder';

interface ReminderItemProps {
  reminder: Reminder;
  onEdit?: (reminder: Reminder) => void;
}

export function ReminderItem({ reminder, onEdit }: ReminderItemProps) {
  const completeReminder = useCompleteReminder();
  const deleteReminder = useDeleteReminder();

  const handleComplete = async () => {
    try {
      await completeReminder.mutateAsync(reminder.id);
    } catch (error) {
      console.error('Failed to complete reminder:', error);
    }
  };

  const handleDelete = async () => {
    if (confirm('Are you sure you want to delete this reminder?')) {
      try {
        await deleteReminder.mutateAsync(reminder.id);
      } catch (error) {
        console.error('Failed to delete reminder:', error);
      }
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const isCompleted = reminder.status === ReminderStatus.COMPLETED;

  return (
    <div
      className={`reminder-item ${reminder.isOverdue ? 'reminder-item--overdue' : ''} ${isCompleted ? 'reminder-item--completed' : ''}`}
    >
      <div className="reminder-item__content">
        <div className="reminder-item__header">
          <span className="reminder-item__due-date">
            {formatDate(reminder.dueAt)}
          </span>
          {reminder.isOverdue && (
            <span className="reminder-item__overdue-badge">Overdue</span>
          )}
          {isCompleted && (
            <span className="reminder-item__completed-badge">Completed</span>
          )}
        </div>

        {reminder.note && (
          <p className="reminder-item__note">{reminder.note}</p>
        )}

        {reminder.contact && (
          <p className="reminder-item__contact">
            Contact: {reminder.contact.name}
            {reminder.contact.email && ` (${reminder.contact.email})`}
          </p>
        )}
      </div>

      <div className="reminder-item__actions">
        {!isCompleted && (
          <>
            <button
              onClick={handleComplete}
              disabled={completeReminder.isPending}
              className="btn-success"
              title="Mark as complete"
            >
              ✓
            </button>
            {onEdit && (
              <button
                onClick={() => onEdit(reminder)}
                className="btn-secondary"
                title="Edit reminder"
              >
                ✎
              </button>
            )}
          </>
        )}
        <button
          onClick={handleDelete}
          disabled={deleteReminder.isPending}
          className="btn-danger"
          title="Delete reminder"
        >
          ✕
        </button>
      </div>
    </div>
  );
}
