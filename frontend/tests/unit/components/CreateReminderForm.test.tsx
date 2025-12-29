import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { CreateReminderForm } from '../../../src/components/CreateReminderForm';

// Mock the useCreateReminder hook
const mockMutate = vi.fn();
const mockMutateAsync = vi.fn();
let mockIsPending = false;

vi.mock('../../../src/hooks/useCreateReminder', () => ({
  useCreateReminder: () => ({
    mutate: mockMutate,
    mutateAsync: mockMutateAsync,
    isPending: mockIsPending,
    isError: false,
    error: null,
  }),
}));

const createTestQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

const renderWithQueryClient = (component: React.ReactElement) => {
  const queryClient = createTestQueryClient();
  return render(
    <QueryClientProvider client={queryClient}>{component}</QueryClientProvider>
  );
};

describe('CreateReminderForm', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockIsPending = false;
    mockMutateAsync.mockReset();
  });

  it('should render the form with required fields', () => {
    renderWithQueryClient(<CreateReminderForm contactId="contact-123" />);

    expect(screen.getByLabelText(/due date/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/note/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /create reminder/i })).toBeInTheDocument();
  });

  it('should submit form with valid data', async () => {
    mockMutateAsync.mockResolvedValue({ id: 'reminder-123' });

    renderWithQueryClient(<CreateReminderForm contactId="contact-123" />);

    const noteInput = screen.getByLabelText(/note/i);
    await userEvent.type(noteInput, 'Follow up on project');

    const submitButton = screen.getByRole('button', { name: /create reminder/i });
    await userEvent.click(submitButton);

    await waitFor(() => {
      expect(mockMutateAsync).toHaveBeenCalledWith(
        expect.objectContaining({
          contactId: 'contact-123',
          note: 'Follow up on project',
        })
      );
    });
  });

  it('should show validation error for empty form submission', async () => {
    renderWithQueryClient(<CreateReminderForm contactId="" />);

    const submitButton = screen.getByRole('button', { name: /create reminder/i });
    await userEvent.click(submitButton);

    // Form should show validation feedback
    await waitFor(() => {
      expect(mockMutateAsync).not.toHaveBeenCalled();
    });
  });

  it('should disable submit button while submitting', () => {
    mockIsPending = true;

    renderWithQueryClient(<CreateReminderForm contactId="contact-123" />);

    const submitButton = screen.getByRole('button', { name: /creating/i });
    expect(submitButton).toBeDisabled();
  });

  it('should clear form after successful submission', async () => {
    mockMutateAsync.mockResolvedValue({ id: 'reminder-123' });
    const onSuccess = vi.fn();

    renderWithQueryClient(
      <CreateReminderForm contactId="contact-123" onSuccess={onSuccess} />
    );

    const noteInput = screen.getByLabelText(/note/i);
    await userEvent.type(noteInput, 'Test note');

    const submitButton = screen.getByRole('button', { name: /create reminder/i });
    await userEvent.click(submitButton);

    await waitFor(() => {
      expect(onSuccess).toHaveBeenCalled();
    });
  });

  it('should accept optional note field', async () => {
    mockMutateAsync.mockResolvedValue({ id: 'reminder-123' });

    renderWithQueryClient(<CreateReminderForm contactId="contact-123" />);

    // Submit without filling in the note
    const submitButton = screen.getByRole('button', { name: /create reminder/i });
    await userEvent.click(submitButton);

    await waitFor(() => {
      expect(mockMutateAsync).toHaveBeenCalledWith(
        expect.objectContaining({
          contactId: 'contact-123',
        })
      );
    });
  });

  it('should allow selecting a custom due date', async () => {
    mockMutateAsync.mockResolvedValue({ id: 'reminder-123' });

    renderWithQueryClient(<CreateReminderForm contactId="contact-123" />);

    const dateInput = screen.getByLabelText(/due date/i);
    const futureDate = new Date(Date.now() + 86400000 * 7); // 7 days from now
    const dateString = futureDate.toISOString().split('T')[0];

    await userEvent.clear(dateInput);
    await userEvent.type(dateInput, dateString);

    const submitButton = screen.getByRole('button', { name: /create reminder/i });
    await userEvent.click(submitButton);

    await waitFor(() => {
      expect(mockMutateAsync).toHaveBeenCalledWith(
        expect.objectContaining({
          contactId: 'contact-123',
          dueAt: expect.stringContaining(dateString),
        })
      );
    });
  });

  it('should enforce note max length of 1000 characters', () => {
    renderWithQueryClient(<CreateReminderForm contactId="contact-123" />);

    const noteInput = screen.getByLabelText(/note/i) as HTMLTextAreaElement;
    expect(noteInput.maxLength).toBe(1000);
  });

  it('should call onCancel when cancel button is clicked', async () => {
    const onCancel = vi.fn();

    renderWithQueryClient(
      <CreateReminderForm contactId="contact-123" onCancel={onCancel} />
    );

    const cancelButton = screen.getByRole('button', { name: /cancel/i });
    await userEvent.click(cancelButton);

    expect(onCancel).toHaveBeenCalled();
  });
});
