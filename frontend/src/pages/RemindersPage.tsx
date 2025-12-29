import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useReminders } from '../hooks/useReminders';
import { ReminderList } from '../components/ReminderList';
import { EditReminderModal } from '../components/EditReminderModal';
import { Reminder, ReminderStatus } from '../types';

type FilterStatus = 'all' | 'PENDING' | 'COMPLETED';

export function RemindersPage() {
  const [filter, setFilter] = useState<FilterStatus>('all');
  const [editingReminder, setEditingReminder] = useState<Reminder | null>(null);

  const { data, isLoading, error, refetch } = useReminders(
    filter === 'all' ? {} : { status: filter }
  );

  const handleEdit = (reminder: Reminder) => {
    setEditingReminder(reminder);
  };

  const handleEditSuccess = () => {
    refetch();
  };

  if (isLoading) {
    return (
      <div className="page reminders-page">
        <h2>Reminders</h2>
        <p>Loading...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page reminders-page">
        <h2>Reminders</h2>
        <p className="error-message">Failed to load reminders. Please try again.</p>
      </div>
    );
  }

  const reminders = data?.data || [];
  const overdueCount = data?.meta?.overdueCount || 0;

  return (
    <div className="page reminders-page">
      <div className="reminders-page__header">
        <h2>Reminders</h2>
        <Link to="/reminders/new?contactId=default" className="btn-primary">
          + New Reminder
        </Link>
      </div>

      <div className="reminders-page__meta">
        <span>Total: {reminders.length}</span>
        {overdueCount > 0 && (
          <span className="overdue-count">Overdue: {overdueCount}</span>
        )}
      </div>

      <div className="reminders-page__filters">
        <button
          className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
          onClick={() => setFilter('all')}
        >
          All
        </button>
        <button
          className={`filter-btn ${filter === 'PENDING' ? 'active' : ''}`}
          onClick={() => setFilter('PENDING')}
        >
          Pending
        </button>
        <button
          className={`filter-btn ${filter === 'COMPLETED' ? 'active' : ''}`}
          onClick={() => setFilter('COMPLETED')}
        >
          Completed
        </button>
      </div>

      <ReminderList
        reminders={reminders}
        onEdit={handleEdit}
        emptyMessage={
          filter === 'all'
            ? 'No reminders yet. Create one to get started!'
            : `No ${filter.toLowerCase()} reminders.`
        }
      />

      {editingReminder && (
        <EditReminderModal
          reminder={editingReminder}
          onClose={() => setEditingReminder(null)}
          onSuccess={handleEditSuccess}
        />
      )}
    </div>
  );
}
