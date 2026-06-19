import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Query,
  UseGuards,
} from '@nestjs/common';
import { Appointment } from './appointment.entity';
import {
  AppointmentsService,
  InvalidRescheduleError,
} from './appointments.service';
import { QueryAppointmentsDto } from './dto/query-appointments.dto';
import { RescheduleAppointmentDto } from './dto/reschedule-appointment.dto';
import { UpdateStatusDto } from './dto/update-status.dto';
import { MutationFailureGuard } from './mutation-failure.guard';

@Controller('appointments')
export class AppointmentsController {
  constructor(private readonly appointmentsService: AppointmentsService) {}

  @Get()
  findAll(@Query() query: QueryAppointmentsDto): Appointment[] {
    return this.appointmentsService.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id') id: string): Appointment {
    return this.appointmentsService.findOne(id);
  }

  /** Update status. Protected by the mutation-failure simulator. */
  @Patch(':id/status')
  @UseGuards(MutationFailureGuard)
  updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdateStatusDto,
  ): Appointment {
    return this.appointmentsService.updateStatus(id, dto);
  }

  /** Reschedule / reassign. Protected by the mutation-failure simulator. */
  @Patch(':id')
  @UseGuards(MutationFailureGuard)
  reschedule(
    @Param('id') id: string,
    @Body() dto: RescheduleAppointmentDto,
  ): Appointment {
    try {
      return this.appointmentsService.reschedule(id, dto);
    } catch (error) {
      if (error instanceof InvalidRescheduleError) {
        throw new BadRequestException(error.message);
      }
      throw error;
    }
  }
}
