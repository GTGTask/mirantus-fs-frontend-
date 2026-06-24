'use client';

import { useEffect, useState } from 'react';
import { Appointment } from '@/app/types';
import { validateRescheduleForm, formatDateTimeInput, dateTimeInputToISO } from '@/app/utils/validation';
import { useReschedule } from '@/app/hooks/useReschedule';

interface RescheduleModalProps {
  appointment: Appointment | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export default function RescheduleModal({
  appointment,
  isOpen,
  onClose,
  onSuccess,
}: RescheduleModalProps) {
  const [appointmentTime, setAppointmentTime] = useState('');
  const [practitioner, setPractitioner] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [apiError, setApiError] = useState<string | null>(null);

  const reschedule = useReschedule({
    onSuccess: () => {
      onSuccess?.();
      handleClose();
    },
    onError: (error) => {
      setApiError(error.message || 'Failed to reschedule appointment');
    },
  });

  useEffect(() => {
    if (appointment && isOpen) {
      setAppointmentTime(formatDateTimeInput(appointment.appointmentTime));
      setPractitioner(appointment.practitioner);
      setErrors({});
      setApiError(null);
    }
  }, [appointment, isOpen]);

  const handleClose = () => {
    setAppointmentTime('');
    setPractitioner('');
    setErrors({});
    setApiError(null);
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const validationErrors = validateRescheduleForm(appointmentTime, practitioner);
    if (validationErrors.length > 0) {
      const errorMap = validationErrors.reduce(
        (acc, err) => ({ ...acc, [err.field]: err.message }),
        {}
      );
      setErrors(errorMap);
      return;
    }

    if (!appointment) return;

    setApiError(null);

    try {
      await reschedule.mutateAsync({
        id: appointment.id,
        data: {
          appointmentTime: dateTimeInputToISO(appointmentTime),
          practitioner,
        },
      });
    } catch (error) {
      // Error is handled in the onError callback
      console.error('Reschedule error:', error);
    }
  };

  if (!isOpen || !appointment) {
    return null;
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-lg max-w-md w-full p-6">
        <h2 className="text-xl font-bold mb-4">Reschedule Appointment</h2>

        <div className="mb-4 p-3 bg-gray-50 rounded">
          <p className="text-sm">
            <strong>Patient:</strong> {appointment.patientName}
          </p>
          <p className="text-sm">
            <strong>ID:</strong> {appointment.id.slice(0, 8)}
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Appointment Time
            </label>
            <input
              type="datetime-local"
              value={appointmentTime}
              onChange={(e) => {
                setAppointmentTime(e.target.value);
                if (errors.appointmentTime) {
                  setErrors({ ...errors, appointmentTime: '' });
                }
              }}
              className={`w-full px-3 py-2 border rounded-md focus:ring-blue-500 focus:border-blue-500 ${
                errors.appointmentTime ? 'border-red-500' : 'border-gray-300'
              }`}
              disabled={reschedule.isPending}
            />
            {errors.appointmentTime && (
              <p className="text-red-600 text-sm mt-1">{errors.appointmentTime}</p>
            )}
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Practitioner
            </label>
            <input
              type="text"
              value={practitioner}
              onChange={(e) => {
                setPractitioner(e.target.value);
                if (errors.practitioner) {
                  setErrors({ ...errors, practitioner: '' });
                }
              }}
              placeholder="Enter practitioner name"
              className={`w-full px-3 py-2 border rounded-md focus:ring-blue-500 focus:border-blue-500 ${
                errors.practitioner ? 'border-red-500' : 'border-gray-300'
              }`}
              disabled={reschedule.isPending}
            />
            {errors.practitioner && (
              <p className="text-red-600 text-sm mt-1">{errors.practitioner}</p>
            )}
          </div>

          {apiError && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded">
              <p className="text-red-700 text-sm">{apiError}</p>
            </div>
          )}

          <div className="flex gap-3">
            <button
              type="button"
              onClick={handleClose}
              disabled={reschedule.isPending}
              className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={reschedule.isPending}
              className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 disabled:opacity-50"
            >
              {reschedule.isPending ? 'Updating...' : 'Reschedule'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
