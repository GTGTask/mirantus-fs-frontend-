import { IsEnum, IsIn, IsOptional, IsString } from 'class-validator';
import { AppointmentStatus } from '../appointment.entity';

/**
 * Query parameters for `GET /appointments`.
 *
 * All fields are optional. Unknown/invalid values are rejected by the global
 * ValidationPipe (e.g. `status=foo` → 400).
 */
export class QueryAppointmentsDto {
  /** Exact-match filter on location, e.g. `?location=Hamburg`. */
  @IsOptional()
  @IsString()
  location?: string;

  /** Filter by status, e.g. `?status=scheduled`. */
  @IsOptional()
  @IsEnum(AppointmentStatus, {
    message: `status must be one of: ${Object.values(AppointmentStatus).join(', ')}`,
  })
  status?: AppointmentStatus;

  /** Only `appointmentTime` is supported as a sort key. */
  @IsOptional()
  @IsIn(['appointmentTime'], {
    message: 'sort must be "appointmentTime"',
  })
  sort?: 'appointmentTime';

  /** Sort direction; defaults to `asc` when `sort` is provided. */
  @IsOptional()
  @IsIn(['asc', 'desc'], {
    message: 'order must be "asc" or "desc"',
  })
  order?: 'asc' | 'desc';
}
