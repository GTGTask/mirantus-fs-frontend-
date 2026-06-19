import { Injectable, NotFoundException, OnModuleInit } from '@nestjs/common';
import { Appointment } from './appointment.entity';
import { QueryAppointmentsDto } from './dto/query-appointments.dto';
import { RescheduleAppointmentDto } from './dto/reschedule-appointment.dto';
import { UpdateStatusDto } from './dto/update-status.dto';
import { buildSeedAppointments } from './seed';

/**
 * Thrown when reschedule input is semantically invalid (e.g. a past time).
 * The controller maps this to an HTTP 400.
 */
export class InvalidRescheduleError extends Error {}

/**
 * In-memory appointments store. There is no database — the store is seeded on
 * boot and lives for the lifetime of the process. Restarting the server resets
 * all data.
 */
@Injectable()
export class AppointmentsService implements OnModuleInit {
  private appointments: Appointment[] = [];

  onModuleInit(): void {
    this.appointments = buildSeedAppointments();
  }

  /** Returns appointments, applying optional filtering and sorting. */
  findAll(query: QueryAppointmentsDto): Appointment[] {
    let result = [...this.appointments];

    if (query.location) {
      result = result.filter((a) => a.location === query.location);
    }

    if (query.status) {
      result = result.filter((a) => a.status === query.status);
    }

    if (query.sort === 'appointmentTime') {
      const direction = query.order === 'desc' ? -1 : 1;
      result.sort(
        (a, b) =>
          direction *
          (new Date(a.appointmentTime).getTime() - new Date(b.appointmentTime).getTime()),
      );
    }

    return result;
  }

  /** Returns a single appointment or throws NotFoundException (404). */
  findOne(id: string): Appointment {
    const appointment = this.appointments.find((a) => a.id === id);
    if (!appointment) {
      throw new NotFoundException(`Appointment ${id} not found`);
    }
    return appointment;
  }

  /** Updates an appointment's status in place. */
  updateStatus(id: string, dto: UpdateStatusDto): Appointment {
    const appointment = this.findOne(id);
    appointment.status = dto.status;
    return appointment;
  }

  /**
   * Reschedules / reassigns an appointment.
   *
   * @throws InvalidRescheduleError if no mutable field is supplied or the new
   *         appointmentTime is in the past.
   */
  reschedule(id: string, dto: RescheduleAppointmentDto): Appointment {
    const appointment = this.findOne(id);

    if (dto.appointmentTime === undefined && dto.practitioner === undefined) {
      throw new InvalidRescheduleError(
        'Provide at least one of appointmentTime or practitioner',
      );
    }

    if (dto.appointmentTime !== undefined) {
      const newTime = new Date(dto.appointmentTime);
      if (Number.isNaN(newTime.getTime())) {
        throw new InvalidRescheduleError('appointmentTime is not a valid date');
      }
      if (newTime.getTime() < Date.now()) {
        throw new InvalidRescheduleError('appointmentTime must not be in the past');
      }
      appointment.appointmentTime = newTime.toISOString();
    }

    if (dto.practitioner !== undefined) {
      appointment.practitioner = dto.practitioner;
    }

    return appointment;
  }
}
