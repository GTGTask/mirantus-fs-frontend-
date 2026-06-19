/**
 * The four lifecycle states a screening appointment can be in.
 * This is the canonical source of truth for the status enum used across
 * DTOs, the service and the seed data.
 */
export enum AppointmentStatus {
  Scheduled = 'scheduled',
  CheckedIn = 'checked_in',
  Completed = 'completed',
  NoShow = 'no_show',
}

export const APPOINTMENT_STATUSES: readonly AppointmentStatus[] =
  Object.values(AppointmentStatus);

/**
 * A single screening appointment.
 *
 * All data is synthetic — there is no real patient information anywhere in
 * this service.
 */
export interface Appointment {
  /** UUID v4. */
  id: string;
  /** Synthetic patient name. */
  patientName: string;
  /** Screening location, e.g. "Berlin-Mitte". */
  location: string;
  /** ISO 8601 timestamp of the appointment. */
  appointmentTime: string;
  /** Current lifecycle status. */
  status: AppointmentStatus;
  /** Name of the practitioner running the screening. */
  practitioner: string;
}
