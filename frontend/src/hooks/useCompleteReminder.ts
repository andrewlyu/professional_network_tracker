import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../services/api';
import type { Reminder } from '../types';

export function useCompleteReminder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (reminderId: string): Promise<Reminder> => {
      const response = await api.post(`/reminders/${reminderId}/complete`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reminders'] });
    },
  });
}
