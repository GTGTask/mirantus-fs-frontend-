import { Module } from '@nestjs/common';
import { AppointmentsModule } from './appointments/appointments.module';
import { HealthModule } from './health/health.module';

@Module({
  imports: [AppointmentsModule, HealthModule],
})
export class AppModule {}
