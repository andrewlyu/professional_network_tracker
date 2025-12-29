import { useState, FormEvent } from 'react';
import { useCreateReminder } from '../hooks/useCreateReminder';

interface CreateReminderFormProps {
  contactId: string;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export function CreateReminderForm({
  contactId,
  onSuccess,
  onCancel,
}: CreateReminderFormProps) {
  const createReminder = useCreateReminder();

  // Default to 3 days from now
  const defaultDate = new Date(Date.now() + 86400000 * 3);
  const defaultDateString = defaultDate.toISOString().split('T')[0];

  const [dueDate, setDueDate] = useState(defaultDateString);
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!contactId) {
      setError('Contact ID is required');
      return;
    }

    try {
      const input = {
        contactId,
        dueAt: dueDate ? new Date(dueDate).toISOString() : undefined,
        note: note || undefined,
      };

      await createReminder.mutateAsync(input);

      // Clear form on success
      setNote('');
      setDueDate(defaultDateString);

      onSuccess?.();
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('An error occurred while creating the reminder');
      }
    }
  };

  return (
    <form onSubmit={handleSubmit} className="create-reminder-form">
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
          placeholder="Add a note for your reminder..."
          rows={4}
        />
        <span className="character-count">{note.length}/1000</span>
      </div>

      <div className="form-actions">
        {onCancel && (
          <button type="button" onClick={onCancel} className="btn-secondary">
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={createReminder.isPending}
          className="btn-primary"
        >
          {createReminder.isPending ? 'Creating...' : 'Create Reminder'}
        </button>
      </div>
    </form>
  );
}
