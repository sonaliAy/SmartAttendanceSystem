import { Controller, Get, Post, Body } from '@nestjs/common';
import { AttendanceService } from './attendance.service';

@Controller('attendance')
export class AttendanceController {
  constructor(private readonly attendanceService: AttendanceService) {}

  @Get()
  async getAll() {
    return this.attendanceService.findAll();
  }

  @Post('punch')
  async punch(@Body('candidateId') candidateId: string) {
    if (!candidateId) {
      return { error: 'candidateId is required' };
    }
    return this.attendanceService.punch(candidateId);
  }
}
