'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/app/utils/apiClient';
import { Appointment, AppointmentStatus } from '@/app/types';

interface UseUpdateStatusOptions {
  onSuccess?: (appointment: Appointment) => void;
  onError?: (error: Error) => void;
}

export function useUpdateStatus(options?: UseUpdateStatusOptions) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      status,
      simulateFailure,
    }: {
      id: string;
      status: AppointmentStatus;
      simulateFailure?: boolean;
    }) => apiClient.updateStatus(id, status, simulateFailure),
    onMutate: async ({ id, status }) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['appointments'] });

      // Snapshot previous data
      const previousData = queryClient.getQueryData<Appointment[]>(['appointments']);

      // Update cache optimistically
      if (previousData) {
        const updated = previousData.map((apt) =>
          apt.id === id ? { ...apt, status } : apt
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
