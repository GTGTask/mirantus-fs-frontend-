'use client';

import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/app/utils/apiClient';
import { Appointment, AppointmentsListParams } from '@/app/types';

export function useAppointments(params?: AppointmentsListParams) {
  return useQuery({
    queryKey: ['appointments', params],
    queryFn: () => apiClient.getAppointments(params),
    staleTime: 1000 * 60 * 5, // 5 minutes
    gcTime: 1000 * 60 * 10, // 10 minutes (formerly cacheTime)
  });
}

export function useAppointment(id: string | null) {
  return useQuery({
    queryKey: ['appointments', id],
    queryFn: () => (id ? apiClient.getAppointment(id) : Promise.reject(new Error('No ID'))),
    enabled: !!id,
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 10,
  });
}
