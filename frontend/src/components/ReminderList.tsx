import { Reminder } from '../types';
import { ReminderItem } from './ReminderItem';

interface ReminderListProps {
  reminders: Reminder[];
  onEdit?: (reminder: Reminder) => void;
  emptyMessage?: string;
}

export function ReminderList({
  reminders,
  onEdit,
  emptyMessage = 'No reminders found',
}: ReminderListProps) {
  if (reminders.length === 0) {
    return (
      <div className="reminder-list reminder-list--empty">
        <p>{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="reminder-list">
      {reminders.map((reminder) => (
        <ReminderItem key={reminder.id} reminder={reminder} onEdit={onEdit} />
      ))}
    </div>
  );
}
