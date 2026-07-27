const { Sequelize, DataTypes, Model } = require('sequelize');

const sequelize = new Sequelize('attendance', 'postgres', '1234', {
  host: 'localhost',
  dialect: 'postgres',
});

class Leave extends Model {}
Leave.init({
  employeeId: { type: DataTypes.STRING, allowNull: false },
  leaveType: { type: DataTypes.STRING, allowNull: false },
  fromDate: { type: DataTypes.DATEONLY, allowNull: false },
  toDate: { type: DataTypes.DATEONLY, allowNull: false },
  totalDays: { type: DataTypes.INTEGER, allowNull: false },
  reason: { type: DataTypes.TEXT, allowNull: false },
  attachment: { type: DataTypes.STRING, allowNull: true },
  status: { type: DataTypes.ENUM('Pending', 'Approved', 'Rejected'), defaultValue: 'Pending', allowNull: false },
  hrRemarks: { type: DataTypes.TEXT, allowNull: true },
  approvedAt: { type: DataTypes.DATE, allowNull: true },
}, { sequelize, modelName: 'Leave', tableName: 'leaves', timestamps: true });

async function test() {
  await sequelize.authenticate();
  const leave = await Leave.findByPk(1);
  console.log("Before:", leave.toJSON());
  leave.status = 'Approved';
  await leave.save();
  console.log("After:", leave.toJSON());
  
  const refetched = await Leave.findByPk(1);
  console.log("Refetched:", refetched.toJSON());
  process.exit(0);
}

test().catch(console.error);
