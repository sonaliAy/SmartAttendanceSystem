import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AttendanceModule } from './attendance/attendance.module';
import { Attendance } from './attendance/attendance.model';
import { LeaveModule } from './leave/leave.module';
import { Leave } from './leave/leave.model';

@Module({
  imports: [
    SequelizeModule.forRoot({
      dialect: 'postgres',
      host: 'localhost',
      port: 5432,
      username: 'postgres',
      password: '1234',
      database: 'attendance',
      models: [Attendance, Leave],
      autoLoadModels: true,
      synchronize: true, // Auto-sync for prototyping
      sync: { alter: true }, // Ensure new columns are added
    }),
    AttendanceModule,
    LeaveModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
