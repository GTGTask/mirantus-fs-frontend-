import { describe, it, expect, beforeEach, vi } from 'vitest';
import { validateRescheduleForm } from '@/app/utils/validation';

describe('validateRescheduleForm', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-06-24T12:00:00Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should return no errors for valid input', () => {
    const futureTime = '2026-06-25T14:00:00Z';
    const practitioner = 'Dr. Smith';

    const errors = validateRescheduleForm(futureTime, practitioner);

    expect(errors).toHaveLength(0);
  });

  it('should reject past appointment times', () => {
    const pastTime = '2026-06-20T10:00:00Z';
    const practitioner = 'Dr. Smith';

    const errors = validateRescheduleForm(pastTime, practitioner);

    expect(errors).toContainEqual(
      expect.objectContaining({
        field: 'appointmentTime',
        message: expect.stringContaining('past'),
      })
    );
  });

  it('should reject current time as appointment time', () => {
    const currentTime = '2026-06-24T12:00:00Z';
    const practitioner = 'Dr. Smith';

    const errors = validateRescheduleForm(currentTime, practitioner);

    expect(errors).toContainEqual(
      expect.objectContaining({
        field: 'appointmentTime',
      })
    );
  });

  it('should reject empty practitioner', () => {
    const futureTime = '2026-06-25T14:00:00Z';
    const practitioner = '';

    const errors = validateRescheduleForm(futureTime, practitioner);

    expect(errors).toContainEqual(
      expect.objectContaining({
        field: 'practitioner',
        message: expect.stringContaining('required'),
      })
    );
  });

  it('should reject whitespace-only practitioner', () => {
    const futureTime = '2026-06-25T14:00:00Z';
    const practitioner = '   ';

    const errors = validateRescheduleForm(futureTime, practitioner);

    expect(errors).toContainEqual(
      expect.objectContaining({
        field: 'practitioner',
      })
    );
  });

  it('should reject empty appointment time', () => {
    const futureTime = '';
    const practitioner = 'Dr. Smith';

    const errors = validateRescheduleForm(futureTime, practitioner);

    expect(errors).toContainEqual(
      expect.objectContaining({
        field: 'appointmentTime',
        message: expect.stringContaining('required'),
      })
    );
  });

  it('should collect multiple errors', () => {
    const pastTime = '2026-06-20T10:00:00Z';
    const emptyPractitioner = '';

    const errors = validateRescheduleForm(pastTime, emptyPractitioner);

    expect(errors).toHaveLength(2);
    expect(errors.map((e) => e.field)).toContain('appointmentTime');
    expect(errors.map((e) => e.field)).toContain('practitioner');
  });
});
