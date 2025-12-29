import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../services/api';
import type { UpdateReminderInput, Reminder } from '../types';

export function useUpdateReminder(reminderId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: UpdateReminderInput): Promise<Reminder> => {
      const response = await api.patch(`/reminders/${reminderId}`, input);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reminders'] });
      queryClient.invalidateQueries({ queryKey: ['reminder', reminderId] });
    },
  });
}
