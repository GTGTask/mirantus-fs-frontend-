export type AppointmentStatus =
  | "scheduled"
  | "checked_in"
  | "completed"
  | "no_show";

export interface Appointment {
  id: string;
  patientName: string;
  location: string;
  appointmentTime: string; // ISO 8601
  status: AppointmentStatus;
  practitioner: string;
}

export interface UpdateStatusRequest {
  status: AppointmentStatus;
}

export interface RescheduleRequest {
  appointmentTime?: string;
  practitioner?: string;
}

export interface ApiResponse<T> {
  data: T;
}

export interface AppointmentsListParams {
  location?: string;
  status?: AppointmentStatus;
  sort?: string;
  order?: "asc" | "desc";
}
