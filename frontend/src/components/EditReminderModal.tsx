import { useState, FormEvent } from 'react';
import { Reminder } from '../types';
import { useUpdateReminder } from '../hooks/useUpdateReminder';

interface EditReminderModalProps {
  reminder: Reminder;
  onClose: () => void;
  onSuccess?: () => void;
}

export function EditReminderModal({
  reminder,
  onClose,
  onSuccess,
}: EditReminderModalProps) {
  const updateReminder = useUpdateReminder(reminder.id);

  const [dueDate, setDueDate] = useState(
    new Date(reminder.dueAt).toISOString().split('T')[0]
  );
  const [note, setNote] = useState(reminder.note || '');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    try {
      await updateReminder.mutateAsync({
        dueAt: new Date(dueDate).toISOString(),
        note: note || undefined,
      });

      onSuccess?.();
      onClose();
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('An error occurred while updating the reminder');
      }
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal__header">
          <h2>Edit Reminder</h2>
          <button onClick={onClose} className="modal__close">
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal__content">
          {error && <div className="error-message">{error}</div>}

          <div className="form-group">
            <label htmlFor="dueDate">Due Date</label>
            <input
              type="date"
              id="dueDate"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              min={new Date().toISOString().split('T')[0]}
            />
          </div>

          <div className="form-group">
            <label htmlFor="note">Note</label>
            <textarea
              id="note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              maxLength={1000}
              rows={4}
            />
            <span className="character-count">{note.length}/1000</span>
          </div>

          <div className="modal__actions">
            <button type="button" onClick={onClose} className="btn-secondary">
              Cancel
            </button>
            <button
              type="submit"
              disabled={updateReminder.isPending}
              className="btn-primary"
            >
              {updateReminder.isPending ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
