import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Attendance } from './attendance.model';

@Injectable()
export class AttendanceService {
  constructor(
    @InjectModel(Attendance)
    private attendanceModel: typeof Attendance,
  ) {}

  async findAll(): Promise<Attendance[]> {
    return this.attendanceModel.findAll({
      order: [['createdAt', 'DESC']],
    });
  }

  async punch(candidateId: string): Promise<{ action: string; record: Attendance }> {
    const now = new Date();
    const dateStr = now.toLocaleDateString('en-GB'); // DD/MM/YYYY
    const timeStr = now.toLocaleTimeString('en-GB', { hour12: false }); // HH:MM:SS

    // Find if there is an existing punch-in today without a punch-out
    const lastRecord = await this.attendanceModel.findOne({
      where: {
        candidateId,
        date: dateStr,
      },
      order: [['createdAt', 'DESC']],
    });

    if (lastRecord && !lastRecord.outTime) {
      // User is punching OUT
      const updatedRecord = await lastRecord.update({ outTime: timeStr });
      return { action: 'OUT', record: updatedRecord };
    } else {
      // User is punching IN
      const newRecord = await this.attendanceModel.create({
        candidateId,
        date: dateStr,
        inTime: timeStr,
      });
      return { action: 'IN', record: newRecord };
    }
  }
}
