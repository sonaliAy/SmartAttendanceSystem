import { Column, Model, Table, DataType } from 'sequelize-typescript';

@Table
export class Attendance extends Model {
  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  candidateId: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  date: string; // DD/MM/YYYY

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  inTime: string; // HH:MM:SS

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  outTime: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
    defaultValue: 'Present',
  })
  status: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
    defaultValue: 'Selfie/Face',
  })
  location: string;
}
