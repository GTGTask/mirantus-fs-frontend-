import { IsBooleanString, IsISO8601, IsOptional, IsString, MinLength } from 'class-validator';

/**
 * Body for `PATCH /appointments/:id` (reschedule / reassign).
 *
 * Both `appointmentTime` and `practitioner` are optional, but at least one
 * must be present (enforced in the service). `appointmentTime` must be a valid
 * ISO 8601 string AND not in the past — the "not in the past" rule is checked
 * in the service so we can compare against the current time.
 */
export class RescheduleAppointmentDto {
  @IsOptional()
  @IsISO8601(
    { strict: true },
    { message: 'appointmentTime must be a valid ISO 8601 date string' },
  )
  appointmentTime?: string;

  @IsOptional()
  @IsString()
  @MinLength(1, { message: 'practitioner must not be empty' })
  practitioner?: string;

  /**
   * Deterministic failure switch. When `"true"`, the request returns 503
   * without mutating. Can also be supplied as a `simulateFailure` query param
   * or an `x-simulate-failure: true` header.
   */
  @IsOptional()
  @IsBooleanString()
  simulateFailure?: string;
}
