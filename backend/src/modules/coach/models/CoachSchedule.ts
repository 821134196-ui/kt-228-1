import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '@shared/db/sequelize';

export interface CoachScheduleAttributes {
  id: string;
  coachId: string;
  date: Date;
  startTime: string;
  endTime: string;
  isAvailable: boolean;
  isRecurring: boolean;
  recurringPattern?: string;
  note?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CoachScheduleCreationAttributes
  extends Optional<CoachScheduleAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

class CoachSchedule extends Model<CoachScheduleAttributes, CoachScheduleCreationAttributes>
  implements CoachScheduleAttributes {
  public id!: string;
  public coachId!: string;
  public date!: Date;
  public startTime!: string;
  public endTime!: string;
  public isAvailable!: boolean;
  public isRecurring!: boolean;
  public recurringPattern?: string;
  public note?: string;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

CoachSchedule.init(
  {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    coachId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'coaches',
        key: 'id',
      },
    },
    date: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    startTime: {
      type: DataTypes.STRING(10),
      allowNull: false,
      comment: 'HH:mm format',
    },
    endTime: {
      type: DataTypes.STRING(10),
      allowNull: false,
      comment: 'HH:mm format',
    },
    isAvailable: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
    isRecurring: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    recurringPattern: {
      type: DataTypes.STRING(50),
      allowNull: true,
      comment: 'e.g. weekly_monday, daily',
    },
    note: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },
  },
  {
    sequelize,
    modelName: 'CoachSchedule',
    tableName: 'coach_schedules',
    indexes: [
      { fields: ['coachId'] },
      { fields: ['date'] },
      { fields: ['coachId', 'date'] },
      { fields: ['isAvailable'] },
    ],
  }
);

export default CoachSchedule;
