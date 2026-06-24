'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/app/utils/apiClient';
import { Appointment, RescheduleRequest } from '@/app/types';

interface UseRescheduleOptions {
  onSuccess?: (appointment: Appointment) => void;
  onError?: (error: Error) => void;
}

export function useReschedule(options?: UseRescheduleOptions) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      data,
      simulateFailure,
    }: {
      id: string;
      data: RescheduleRequest;
      simulateFailure?: boolean;
    }) => apiClient.reschedule(id, data, simulateFailure),
    onMutate: async ({ id, data }) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['appointments'] });

      // Snapshot previous data
      const previousData = queryClient.getQueryData<Appointment[]>(['appointments']);

      // Update cache optimistically
      if (previousData) {
        const updated = previousData.map((apt) =>
          apt.id === id ? { ...apt, ...data } : apt
        );
        queryClient.setQueryData(['appointments'], updated);
      }

      return { previousData };
    },
    onSuccess: (appointment, variables, context) => {
      // Refetch to ensure data is in sync
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
      options?.onSuccess?.(appointment);
    },
    onError: (error, variables, context: any) => {
      // Rollback to previous data
      if (context?.previousData) {
        queryClient.setQueryData(['appointments'], context.previousData);
      }
      options?.onError?.(error as Error);
    },
  });
}
