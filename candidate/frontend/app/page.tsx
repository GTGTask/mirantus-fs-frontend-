'use client';

import { useCallback, useState, useMemo } from 'react';
import { useAppointments } from '@/app/hooks/useAppointments';
import { Appointment, AppointmentStatus, AppointmentsListParams } from '@/app/types';
import AppointmentTable from './components/AppointmentTable';
import FilterBar from './components/FilterBar';
import Summary from './components/Summary';
import RescheduleModal from './components/RescheduleModal';

export default function Home() {
  const [filters, setFilters] = useState<AppointmentsListParams>({});
  const [selectedAppointmentForReschedule, setSelectedAppointmentForReschedule] =
    useState<Appointment | null>(null);
  const [isRescheduleModalOpen, setIsRescheduleModalOpen] = useState(false);

  const {
    data: appointments = [],
    isLoading,
    error,
    refetch,
  } = useAppointments(filters);

  // Get all appointments for filter dropdowns (unfiltered)
  const { data: allAppointments = [] } = useAppointments({});

  const displayedAppointments = useMemo(() => {
    if (filters.location || filters.status) {
      return appointments;
    }
    return appointments;
  }, [appointments, filters]);

  const handleFilterChange = useCallback(
    (newFilters: AppointmentsListParams) => {
      setFilters(newFilters);
    },
    []
  );

  const handleReschedule = useCallback((appointmentId: string) => {
    const appointment = appointments.find((apt) => apt.id === appointmentId);
    if (appointment) {
      setSelectedAppointmentForReschedule(appointment);
      setIsRescheduleModalOpen(true);
    }
  }, [appointments]);

  const handleRescheduleModalClose = useCallback(() => {
    setIsRescheduleModalOpen(false);
    setSelectedAppointmentForReschedule(null);
  }, []);

  const handleRescheduleSuccess = useCallback(() => {
    handleRescheduleModalClose();
    refetch();
  }, [handleRescheduleModalClose, refetch]);

  return (
    <main className="min-h-full bg-gray-50 py-6">
      <div className="max-w-7xl mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Screening Operations Console
          </h1>
          <p className="text-gray-600">
            Manage screening appointments across all locations
          </p>
        </div>

        <div className="space-y-6">
          {/* Summary Section */}
          <Summary appointments={displayedAppointments} />

          {/* Filter Section */}
          <FilterBar
            appointments={allAppointments}
            onFilterChange={handleFilterChange}
            selectedLocation={filters.location}
            selectedStatus={filters.status}
          />

          {/* Table Section */}
          <AppointmentTable
            appointments={displayedAppointments}
            onStatusChange={() => {
              // Status change is handled by the StatusSelect component mutation
              refetch();
            }}
            onReschedule={handleReschedule}
            isLoading={isLoading}
            error={error ? (error as Error).message : null}
            onRetry={() => refetch()}
          />
        </div>
      </div>

      {/* Reschedule Modal */}
      <RescheduleModal
        appointment={selectedAppointmentForReschedule}
        isOpen={isRescheduleModalOpen}
        onClose={handleRescheduleModalClose}
        onSuccess={handleRescheduleSuccess}
      />
    </main>
  );
}
