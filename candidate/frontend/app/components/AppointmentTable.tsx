'use client';

import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  useReactTable,
  Row,
} from '@tanstack/react-table';
import { Appointment, AppointmentStatus } from '@/app/types';
import { formatDateTime } from '@/app/utils/validation';
import StatusSelect from './StatusSelect';
import { useCallback, useState } from 'react';

interface AppointmentTableProps {
  appointments: Appointment[];
  onStatusChange?: (id: string, status: AppointmentStatus) => void;
  onReschedule?: (id: string) => void;
  isLoading?: boolean;
  error?: string | null;
  onRetry?: () => void;
}

const columnHelper = createColumnHelper<Appointment>();

export default function AppointmentTable({
  appointments,
  onStatusChange,
  onReschedule,
  isLoading,
  error,
  onRetry,
}: AppointmentTableProps) {
  const [failingRowId, setFailingRowId] = useState<string | null>(null);
  const [failedRowMessage, setFailedRowMessage] = useState<string | null>(null);

  const handleStatusChangeWithFeedback = useCallback(
    (id: string, status: AppointmentStatus) => {
      setFailingRowId(null);
      setFailedRowMessage(null);
      onStatusChange?.(id, status);
    },
    [onStatusChange]
  );

  const handleStatusError = useCallback((id: string, error: string) => {
    setFailingRowId(id);
    setFailedRowMessage(error);
  }, []);

  const columns = [
    columnHelper.accessor('id', {
      header: 'ID',
      cell: (info) => info.getValue().slice(0, 8),
    }),
    columnHelper.accessor('patientName', {
      header: 'Patient Name',
      cell: (info) => info.getValue(),
    }),
    columnHelper.accessor('location', {
      header: 'Location',
      cell: (info) => <span style={{ color: '#000' }}>{info.getValue()}</span>,
    }),
    columnHelper.accessor('appointmentTime', {
      header: 'Appointment Time',
      cell: (info) => formatDateTime(info.getValue()),
    }),
    columnHelper.accessor('practitioner', {
      header: 'Practitioner',
      cell: (info) => info.getValue(),
    }),
    columnHelper.accessor('status', {
      header: 'Status',
      cell: (info) => (
        <StatusSelect
          appointmentId={info.row.original.id}
          currentStatus={info.getValue()}
          onChange={(status) => handleStatusChangeWithFeedback(info.row.original.id, status)}
          onError={(error) => handleStatusError(info.row.original.id, error)}
          isError={failingRowId === info.row.original.id}
          errorMessage={failingRowId === info.row.original.id ? failedRowMessage : null}
        />
      ),
    }),
    columnHelper.display({
      header: 'Actions',
      cell: (info) => (
        <button
          onClick={() => onReschedule?.(info.row.original.id)}
          className="px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600 text-sm"
        >
          Reschedule
        </button>
      ),
    }),
  ];

  const table = useReactTable({
    data: appointments,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
        <span className="ml-3">Loading appointments...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded p-4">
        <h3 className="text-red-800 font-semibold">Error loading appointments</h3>
        <p className="text-red-700 text-sm mt-1">{error}</p>
        {onRetry && (
          <button
            onClick={onRetry}
            className="mt-3 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
          >
            Retry
          </button>
        )}
      </div>
    );
  }

  if (appointments.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">No appointments found.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-gray-200">
      <table className="w-full text-sm">
        <thead className="bg-gray-50 border-b border-gray-200">
          {table.getHeaderGroups().map((headerGroup) => (
            <tr key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <th
                  key={header.id}
                  className="text-left px-4 py-3 font-semibold text-gray-700"
                >
                  {header.isPlaceholder
                    ? null
                    : flexRender(header.column.columnDef.header, header.getContext())}
                </th>
              ))}
            </tr>
          ))}
        </thead>
        <tbody>
          {table.getRowModel().rows.map((row) => (
            <tr
              key={row.id}
              className={`border-b border-gray-200 ${
                failingRowId === row.original.id ? 'bg-red-50' : 'hover:bg-gray-50'
              }`}
            >
              {row.getVisibleCells().map((cell) => (
                <td key={cell.id} className="px-4 py-3 !text-black">
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
