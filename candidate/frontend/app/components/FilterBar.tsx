'use client';

import { useCallback, useMemo } from 'react';
import { Appointment, AppointmentStatus } from '@/app/types';

interface FilterBarProps {
  appointments: Appointment[];
  onFilterChange: (filters: { location?: string; status?: AppointmentStatus }) => void;
  selectedLocation?: string;
  selectedStatus?: AppointmentStatus;
}

const statusOptions: AppointmentStatus[] = ['scheduled', 'checked_in', 'completed', 'no_show'];

export default function FilterBar({
  appointments,
  onFilterChange,
  selectedLocation,
  selectedStatus,
}: FilterBarProps) {
  // Extract unique locations from appointments
  const locations = useMemo(() => {
    return Array.from(new Set(appointments.map((apt) => apt.location))).sort();
  }, [appointments]);

  const handleLocationChange = useCallback(
    (location: string) => {
      const newLocation = location === '' ? undefined : location;
      onFilterChange({ location: newLocation, status: selectedStatus });
    },
    [selectedStatus, onFilterChange]
  );

  const handleStatusChange = useCallback(
    (status: string) => {
      const newStatus = status === '' ? undefined : (status as AppointmentStatus);
      onFilterChange({ location: selectedLocation, status: newStatus });
    },
    [selectedLocation, onFilterChange]
  );

  const handleClearFilters = useCallback(() => {
    onFilterChange({});
  }, [onFilterChange]);

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4">
      <div className="flex flex-wrap gap-4 items-end">
        <div className="flex-1 min-w-[200px]">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Location
          </label>
          <select
            value={selectedLocation || ''}
            onChange={(e) => handleLocationChange(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 !text-black"
          >
            <option value="" style={{ color: '#000' }}>
              All Locations
            </option>
            {locations.map((location) => (
              <option key={location} value={location} style={{ color: '#000' }}>
                {location}
              </option>
            ))}
          </select>
        </div>

        <div className="flex-1 min-w-[200px]">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Status
          </label>
          <select
            value={selectedStatus || ''}
            onChange={(e) => handleStatusChange(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 !text-black"
          >
            <option value="" style={{ color: '#000' }}>
              All Statuses
            </option>
            {statusOptions.map((status) => (
              <option key={status} value={status} style={{ color: '#000' }}>
                {status}
              </option>
            ))}
          </select>
        </div>

        <button
          onClick={handleClearFilters}
          className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300"
        >
          Clear Filters
        </button>
      </div>
    </div>
  );
}
