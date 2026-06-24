'use client';

import { useMemo } from 'react';
import { Appointment } from '@/app/types';

interface SummaryProps {
  appointments: Appointment[];
}

export default function Summary({ appointments }: SummaryProps) {
  const counts = useMemo(() => {
    return {
      scheduled: appointments.filter((apt) => apt.status === 'scheduled').length,
      checked_in: appointments.filter((apt) => apt.status === 'checked_in').length,
      completed: appointments.filter((apt) => apt.status === 'completed').length,
      no_show: appointments.filter((apt) => apt.status === 'no_show').length,
    };
  }, [appointments]);

  const statuses = [
    { key: 'scheduled', label: 'Scheduled', color: 'bg-blue-50 text-blue-800' },
    { key: 'checked_in', label: 'Checked In', color: 'bg-yellow-50 text-yellow-800' },
    { key: 'completed', label: 'Completed', color: 'bg-green-50 text-green-800' },
    { key: 'no_show', label: 'No Show', color: 'bg-red-50 text-red-800' },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {statuses.map(({ key, label, color }) => (
        <div key={key} className={`p-4 rounded-lg ${color}`}>
          <p className="text-sm font-medium">{label}</p>
          <p className="text-2xl font-bold mt-1">{counts[key as keyof typeof counts]}</p>
        </div>
      ))}
    </div>
  );
}
