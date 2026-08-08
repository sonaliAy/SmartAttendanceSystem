import { Controller, Post, Body, Get, Param, Patch, Query } from '@nestjs/common';
import { LeaveService } from './leave.service';

@Controller()
export class LeaveController {
  constructor(private readonly leaveService: LeaveService) {}

  @Post('api/leave/apply')
  async applyLeave(@Body() body: any) {
    return this.leaveService.applyLeave(body);
  }

  @Get('api/leave/my-leaves/:employeeId')
  async getMyLeaves(@Param('employeeId') employeeId: string) {
    return this.leaveService.getMyLeaves(employeeId);
  }

  @Get('api/admin/leaves')
  async getAllLeaves(@Query('approverName') approverName?: string) {
    return this.leaveService.getAllLeaves(approverName);
  }

  @Patch('api/admin/leaves/:id/approve')
  async approveLeave(@Param('id') id: number, @Body() body: any) {
    return this.leaveService.updateLeaveStatus(id, 'Approved', body.hrRemarks);
  }

  @Patch('api/admin/leaves/:id/reject')
  async rejectLeave(@Param('id') id: number, @Body() body: any) {
    return this.leaveService.updateLeaveStatus(id, 'Rejected', body.hrRemarks);
  }
}
