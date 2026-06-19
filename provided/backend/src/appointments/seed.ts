import { randomUUID } from 'node:crypto';
import { Appointment, AppointmentStatus } from './appointment.entity';

/**
 * Seed data for the in-memory store.
 *
 * Everything here is SYNTHETIC — no real patient data. Names, practitioners
 * and locations are made up for the purposes of the case study.
 *
 * Appointment times are computed RELATIVE to the moment the server boots
 * (`offsetHours`). This keeps the "past vs. upcoming" split meaningful no
 * matter when a candidate runs the backend, which matters because the
 * reschedule endpoint rejects times in the past.
 *
 * Coverage guaranteed by this seed:
 *   - 4 locations: Berlin-Mitte, Berlin-Kreuzberg, Hamburg, Munich
 *   - all 4 statuses: scheduled, checked_in, completed, no_show
 *   - 5 practitioners
 *   - a realistic mix of past and upcoming appointments
 */

const LOCATIONS = {
  berlinMitte: 'Berlin-Mitte',
  berlinKreuzberg: 'Berlin-Kreuzberg',
  hamburg: 'Hamburg',
  munich: 'Munich',
} as const;

const PRACTITIONERS = {
  weber: 'Dr. Anika Weber',
  schulz: 'Dr. Tobias Schulz',
  fischer: 'Dr. Lena Fischer',
  hoffmann: 'Dr. Marco Hoffmann',
  bauer: 'Dr. Priya Bauer',
} as const;

interface SeedSpec {
  patientName: string;
  location: string;
  /** Hours relative to boot time. Negative = in the past, positive = upcoming. */
  offsetHours: number;
  status: AppointmentStatus;
  practitioner: string;
}

/**
 * 25 synthetic appointments. Past appointments (negative offsets) lean toward
 * completed / checked_in / no_show, while upcoming ones (positive offsets) are
 * mostly scheduled — mirroring how a real day's roster would look.
 */
const SEED_SPECS: readonly SeedSpec[] = [
  // ---- Past (already happened relative to boot) ----
  { patientName: 'Mara Lindqvist', location: LOCATIONS.berlinMitte, offsetHours: -72, status: AppointmentStatus.Completed, practitioner: PRACTITIONERS.weber },
  { patientName: 'Jonas Petersen', location: LOCATIONS.berlinMitte, offsetHours: -49, status: AppointmentStatus.Completed, practitioner: PRACTITIONERS.schulz },
  { patientName: 'Carla Moretti', location: LOCATIONS.hamburg, offsetHours: -30, status: AppointmentStatus.NoShow, practitioner: PRACTITIONERS.fischer },
  { patientName: 'Felix Brandt', location: LOCATIONS.munich, offsetHours: -27, status: AppointmentStatus.Completed, practitioner: PRACTITIONERS.hoffmann },
  { patientName: 'Yusuf Demir', location: LOCATIONS.berlinKreuzberg, offsetHours: -24, status: AppointmentStatus.Completed, practitioner: PRACTITIONERS.bauer },
  { patientName: 'Sofia Almeida', location: LOCATIONS.hamburg, offsetHours: -20, status: AppointmentStatus.NoShow, practitioner: PRACTITIONERS.fischer },
  { patientName: 'Liam O’Connor', location: LOCATIONS.munich, offsetHours: -8, status: AppointmentStatus.Completed, practitioner: PRACTITIONERS.weber },
  { patientName: 'Nadia Haddad', location: LOCATIONS.berlinMitte, offsetHours: -5, status: AppointmentStatus.CheckedIn, practitioner: PRACTITIONERS.schulz },
  { patientName: 'Erik Lindholm', location: LOCATIONS.berlinKreuzberg, offsetHours: -2, status: AppointmentStatus.CheckedIn, practitioner: PRACTITIONERS.bauer },

  // ---- Imminent / today ----
  { patientName: 'Greta Vogel', location: LOCATIONS.hamburg, offsetHours: 1, status: AppointmentStatus.CheckedIn, practitioner: PRACTITIONERS.fischer },
  { patientName: 'Ravi Menon', location: LOCATIONS.munich, offsetHours: 2, status: AppointmentStatus.Scheduled, practitioner: PRACTITIONERS.hoffmann },
  { patientName: 'Hannah Krause', location: LOCATIONS.berlinMitte, offsetHours: 3, status: AppointmentStatus.Scheduled, practitioner: PRACTITIONERS.weber },
  { patientName: 'Diego Fernandez', location: LOCATIONS.berlinKreuzberg, offsetHours: 4, status: AppointmentStatus.Scheduled, practitioner: PRACTITIONERS.schulz },
  { patientName: 'Aiko Tanaka', location: LOCATIONS.hamburg, offsetHours: 5, status: AppointmentStatus.Scheduled, practitioner: PRACTITIONERS.fischer },

  // ---- Upcoming ----
  { patientName: 'Markus Wagner', location: LOCATIONS.munich, offsetHours: 26, status: AppointmentStatus.Scheduled, practitioner: PRACTITIONERS.bauer },
  { patientName: 'Elena Rossi', location: LOCATIONS.berlinMitte, offsetHours: 28, status: AppointmentStatus.Scheduled, practitioner: PRACTITIONERS.hoffmann },
  { patientName: 'Tomasz Kowalski', location: LOCATIONS.berlinKreuzberg, offsetHours: 31, status: AppointmentStatus.Scheduled, practitioner: PRACTITIONERS.weber },
  { patientName: 'Amira Saleh', location: LOCATIONS.hamburg, offsetHours: 49, status: AppointmentStatus.Scheduled, practitioner: PRACTITIONERS.fischer },
  { patientName: 'Paul Becker', location: LOCATIONS.munich, offsetHours: 52, status: AppointmentStatus.Scheduled, practitioner: PRACTITIONERS.schulz },
  { patientName: 'Ingrid Sorensen', location: LOCATIONS.berlinMitte, offsetHours: 55, status: AppointmentStatus.Scheduled, practitioner: PRACTITIONERS.bauer },
  { patientName: 'Omar Khalil', location: LOCATIONS.berlinKreuzberg, offsetHours: 72, status: AppointmentStatus.Scheduled, practitioner: PRACTITIONERS.hoffmann },
  { patientName: 'Beatrix Holm', location: LOCATIONS.hamburg, offsetHours: 75, status: AppointmentStatus.Scheduled, practitioner: PRACTITIONERS.weber },
  { patientName: 'Lucas Schneider', location: LOCATIONS.munich, offsetHours: 98, status: AppointmentStatus.Scheduled, practitioner: PRACTITIONERS.fischer },
  { patientName: 'Zofia Nowak', location: LOCATIONS.berlinMitte, offsetHours: 101, status: AppointmentStatus.Scheduled, practitioner: PRACTITIONERS.schulz },
  { patientName: 'Mateo Garcia', location: LOCATIONS.berlinKreuzberg, offsetHours: 120, status: AppointmentStatus.Scheduled, practitioner: PRACTITIONERS.bauer },
];

/**
 * Build the seed appointment list. Times are derived from `bootTime` so that
 * past/upcoming stay correct on every boot.
 *
 * @param bootTime reference moment used to anchor the relative offsets.
 *                 Defaults to "now". Injectable for deterministic tests.
 */
export function buildSeedAppointments(bootTime: Date = new Date()): Appointment[] {
  const base = bootTime.getTime();
  return SEED_SPECS.map((spec) => ({
    id: randomUUID(),
    patientName: spec.patientName,
    location: spec.location,
    appointmentTime: new Date(base + spec.offsetHours * 60 * 60 * 1000).toISOString(),
    status: spec.status,
    practitioner: spec.practitioner,
  }));
}
