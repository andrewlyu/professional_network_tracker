import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../services/api';
import type { CreateReminderInput, Reminder } from '../types';

export function useCreateReminder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: CreateReminderInput): Promise<Reminder> => {
      const response = await api.post('/reminders', input);
      return response.data;
    },
    onSuccess: () => {
      // Invalidate reminders list query to refetch
      queryClient.invalidateQueries({ queryKey: ['reminders'] });
    },
  });
}
