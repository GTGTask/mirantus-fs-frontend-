'use client';

import { useState } from 'react';
import { AppointmentStatus } from '@/app/types';
import { useUpdateStatus } from '@/app/hooks/useUpdateStatus';

interface StatusSelectProps {
  appointmentId: string;
  currentStatus: AppointmentStatus;
  onChange: (status: AppointmentStatus) => void;
  onError: (error: string) => void;
  isError?: boolean;
  errorMessage?: string | null;
}

const statuses: AppointmentStatus[] = ['scheduled', 'checked_in', 'completed', 'no_show'];

export default function StatusSelect({
  appointmentId,
  currentStatus,
  onChange,
  onError,
  isError,
  errorMessage,
}: StatusSelectProps) {
  const [showDropdown, setShowDropdown] = useState(false);
  const updateStatus = useUpdateStatus({
    onError: (error) => {
      onError(error.message || 'Failed to update status');
    },
  });

  const handleStatusChange = async (newStatus: AppointmentStatus) => {
    if (newStatus === currentStatus) {
      setShowDropdown(false);
      return;
    }

    onChange(newStatus);
    setShowDropdown(false);

    try {
      await updateStatus.mutateAsync({ id: appointmentId, status: newStatus });
    } catch (error) {
      // Error is handled in the onError callback
      console.error('Status update error:', error);
    }
  };

  const getStatusColor = (status: AppointmentStatus) => {
    switch (status) {
      case 'scheduled':
        return 'bg-blue-100 text-blue-900';
      case 'checked_in':
        return 'bg-yellow-100 text-yellow-900';
      case 'completed':
        return 'bg-green-100 text-green-900';
      case 'no_show':
        return 'bg-red-100 text-red-900';
      default:
        return 'bg-gray-100 text-gray-900';
    }
  };

  return (
    <div className="relative">
      <button
        onClick={() => setShowDropdown(!showDropdown)}
        disabled={updateStatus.isPending}
        className={`px-3 py-1 rounded text-sm font-medium cursor-pointer ${getStatusColor(
          currentStatus
        )} ${
          isError ? 'border-2 border-red-500' : ''
        } disabled:opacity-50 ${updateStatus.isPending ? 'opacity-60' : ''} !text-black`}
      >
        {updateStatus.isPending ? 'Updating...' : currentStatus}
      </button>

      {showDropdown && (
        <div className="absolute top-full mt-1 left-0 bg-white border border-gray-300 rounded shadow-lg z-10">
          {statuses.map((status) => (
            <button
              key={status}
              onClick={() => handleStatusChange(status)}
              className={`block w-full text-left px-4 py-2 !text-black hover:bg-gray-100 ${
                status === currentStatus ? 'bg-blue-50 font-semibold' : ''
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      )}

      {isError && errorMessage && (
        <div className="text-red-600 text-xs mt-1">{errorMessage}</div>
      )}
    </div>
  );
}
