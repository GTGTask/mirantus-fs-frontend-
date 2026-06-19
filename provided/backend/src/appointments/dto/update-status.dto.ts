import { IsBooleanString, IsEnum, IsOptional } from 'class-validator';
import { AppointmentStatus } from '../appointment.entity';

/**
 * Body for `PATCH /appointments/:id/status`.
 */
export class UpdateStatusDto {
  @IsEnum(AppointmentStatus, {
    message: `status must be one of: ${Object.values(AppointmentStatus).join(', ')}`,
  })
  status!: AppointmentStatus;

  /**
   * Deterministic failure switch. When `"true"`, the request returns 503
   * without mutating. Can also be supplied as a `simulateFailure` query param
   * or an `x-simulate-failure: true` header.
   */
  @IsOptional()
  @IsBooleanString()
  simulateFailure?: string;
}
