import { Column, Model, Table, DataType } from 'sequelize-typescript';

@Table({ tableName: 'leaves', timestamps: true })
export class Leave extends Model {
  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  employeeId: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  leaveType: string;

  @Column({
    type: DataType.DATEONLY,
    allowNull: false,
  })
  fromDate: string;

  @Column({
    type: DataType.DATEONLY,
    allowNull: false,
  })
  toDate: string;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  totalDays: number;

  @Column({
    type: DataType.TEXT,
    allowNull: false,
  })
  reason: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  attachment: string;

  @Column({
    type: DataType.ENUM('Pending', 'Approved', 'Rejected'),
    defaultValue: 'Pending',
    allowNull: false,
  })
  status: string;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  hrRemarks: string;

  @Column({
    type: DataType.DATE,
    allowNull: true,
  })
  approvedAt: Date;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  approverName: string;
}
