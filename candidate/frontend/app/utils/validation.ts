export interface ValidationError {
  field: string;
  message: string;
}

export function validateRescheduleForm(
  appointmentTime: string,
  practitioner: string,
): ValidationError[] {
  const errors: ValidationError[] = [];

  // Check if practitioner is required and provided
  if (!practitioner || practitioner.trim() === "") {
    errors.push({ field: "practitioner", message: "Practitioner is required" });
  }

  // Check if appointmentTime is required and provided
  if (!appointmentTime) {
    errors.push({
      field: "appointmentTime",
      message: "Appointment time is required",
    });
  } else {
    // Check if the appointment time is in the past
    const appointmentDate = new Date(appointmentTime);
    const now = new Date();

    if (appointmentDate <= now) {
      errors.push({
        field: "appointmentTime",
        message: "Appointment time cannot be in the past",
      });
    }
  }

  return errors;
}

export function formatDateTime(isoString: string): string {
  const date = new Date(isoString);
  return date.toLocaleString("en-US", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
}

export function formatDateTimeInput(isoString: string): string {
  const date = new Date(isoString);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

export function dateTimeInputToISO(dateTimeInput: string): string {
  const date = new Date(dateTimeInput);
  return date.toISOString();
}
