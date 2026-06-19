import { NotFoundException } from '@nestjs/common';
import {
  AppointmentsService,
  InvalidRescheduleError,
} from './appointments.service';
import { AppointmentStatus } from './appointment.entity';

describe('AppointmentsService', () => {
  let service: AppointmentsService;

  beforeEach(() => {
    service = new AppointmentsService();
    service.onModuleInit(); // seed the in-memory store
  });

  it('seeds ~25 appointments covering all statuses and 4 locations', () => {
    const all = service.findAll({});
    expect(all.length).toBeGreaterThanOrEqual(20);

    const statuses = new Set(all.map((a) => a.status));
    expect(statuses).toEqual(
      new Set([
        AppointmentStatus.Scheduled,
        AppointmentStatus.CheckedIn,
        AppointmentStatus.Completed,
        AppointmentStatus.NoShow,
      ]),
    );

    const locations = new Set(all.map((a) => a.location));
    expect(locations).toEqual(
      new Set(['Berlin-Mitte', 'Berlin-Kreuzberg', 'Hamburg', 'Munich']),
    );
  });

  it('filters by location and status', () => {
    const hamburg = service.findAll({ location: 'Hamburg' });
    expect(hamburg.every((a) => a.location === 'Hamburg')).toBe(true);
    expect(hamburg.length).toBeGreaterThan(0);

    const scheduled = service.findAll({ status: AppointmentStatus.Scheduled });
    expect(scheduled.every((a) => a.status === AppointmentStatus.Scheduled)).toBe(true);
  });

  it('sorts by appointmentTime ascending and descending', () => {
    const asc = service.findAll({ sort: 'appointmentTime', order: 'asc' });
    const ascTimes = asc.map((a) => new Date(a.appointmentTime).getTime());
    expect([...ascTimes].sort((x, y) => x - y)).toEqual(ascTimes);

    const desc = service.findAll({ sort: 'appointmentTime', order: 'desc' });
    const descTimes = desc.map((a) => new Date(a.appointmentTime).getTime());
    expect([...descTimes].sort((x, y) => y - x)).toEqual(descTimes);
  });

  it('throws NotFoundException for an unknown id', () => {
    expect(() => service.findOne('does-not-exist')).toThrow(NotFoundException);
  });

  it('updates status', () => {
    const target = service.findAll({})[0];
    const updated = service.updateStatus(target.id, {
      status: AppointmentStatus.Completed,
    });
    expect(updated.status).toBe(AppointmentStatus.Completed);
    expect(service.findOne(target.id).status).toBe(AppointmentStatus.Completed);
  });

  it('reschedules to a future time and reassigns practitioner', () => {
    const target = service.findAll({})[0];
    const future = new Date(Date.now() + 1000 * 60 * 60 * 48).toISOString();
    const updated = service.reschedule(target.id, {
      appointmentTime: future,
      practitioner: 'Dr. Test Practitioner',
    });
    expect(updated.appointmentTime).toBe(future);
    expect(updated.practitioner).toBe('Dr. Test Practitioner');
  });

  it('rejects a reschedule to a past time', () => {
    const target = service.findAll({})[0];
    const past = new Date(Date.now() - 1000 * 60 * 60).toISOString();
    expect(() => service.reschedule(target.id, { appointmentTime: past })).toThrow(
      InvalidRescheduleError,
    );
  });

  it('rejects an empty reschedule payload', () => {
    const target = service.findAll({})[0];
    expect(() => service.reschedule(target.id, {})).toThrow(InvalidRescheduleError);
  });
});
