import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Leave } from './leave.model';

@Injectable()
export class LeaveService {
  constructor(
    @InjectModel(Leave)
    private leaveModel: typeof Leave,
  ) {}

  async applyLeave(data: Partial<Leave>): Promise<Leave> {
    return this.leaveModel.create(data);
  }

  async getMyLeaves(employeeId: string): Promise<Leave[]> {
    return this.leaveModel.findAll({
      where: { employeeId },
      order: [['createdAt', 'DESC']],
    });
  }

  async getAllLeaves(approverName?: string): Promise<Leave[]> {
    const whereClause: any = {};
    if (approverName) {
      whereClause.approverName = approverName;
    }
    return this.leaveModel.findAll({
      where: whereClause,
      order: [['createdAt', 'DESC']],
    });
  }

  async updateLeaveStatus(id: number | string, status: string, hrRemarks?: string): Promise<Leave> {
    const numericId = Number(id);
    const leave = await this.leaveModel.findByPk(numericId);
    if (!leave) {
      throw new NotFoundException(`Leave request with id ${id} not found`);
    }

    const updates: any = { status };
    if (hrRemarks !== undefined) updates.hrRemarks = hrRemarks;
    if (status !== 'Pending') {
      updates.approvedAt = new Date();
    }

    await this.leaveModel.update(updates, { where: { id: numericId } });
    
    // Return updated record
    return this.leaveModel.findByPk(numericId) as Promise<Leave>;
  }
}
