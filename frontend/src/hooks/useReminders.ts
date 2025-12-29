import { useQuery } from '@tanstack/react-query';
import { api } from '../services/api';
import type { ReminderListResponse } from '../types';

interface UseRemindersOptions {
  status?: string;
  limit?: number;
  offset?: number;
}

export function useReminders(options: UseRemindersOptions = {}) {
  return useQuery({
    queryKey: ['reminders', options],
    queryFn: async (): Promise<ReminderListResponse> => {
      const params = new URLSearchParams();
      if (options.status) params.append('status', options.status);
      if (options.limit) params.append('limit', options.limit.toString());
      if (options.offset) params.append('offset', options.offset.toString());

      const url = `/reminders${params.toString() ? `?${params.toString()}` : ''}`;
      const response = await api.get(url);
      return response.data;
    },
  });
}
