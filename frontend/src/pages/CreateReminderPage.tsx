import { useNavigate, useSearchParams } from 'react-router-dom';
import { CreateReminderForm } from '../components/CreateReminderForm';

export function CreateReminderPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const contactId = searchParams.get('contactId') || '';

  const handleSuccess = () => {
    navigate('/reminders');
  };

  const handleCancel = () => {
    navigate(-1);
  };

  if (!contactId) {
    return (
      <div className="page create-reminder-page">
        <h2>Create Reminder</h2>
        <p className="error-message">
          No contact selected. Please select a contact first.
        </p>
        <button onClick={() => navigate('/contacts')} className="btn-primary">
          Go to Contacts
        </button>
      </div>
    );
  }

  return (
    <div className="page create-reminder-page">
      <h2>Create Reminder</h2>
      <CreateReminderForm
        contactId={contactId}
        onSuccess={handleSuccess}
        onCancel={handleCancel}
      />
    </div>
  );
}
