import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '@shared/db/sequelize';
import { CourseType, BookingStatus } from '@shared/types';

export interface CourseBookingAttributes {
  id: string;
  bookingNo: string;
  coachId: string;
  memberId?: string;
  customerName: string;
  customerPhone: string;
  courseType: CourseType;
  date: Date;
  startTime: string;
  endTime: string;
  participants: number;
  originalPrice: number;
  actualPrice: number;
  status: BookingStatus;
  note?: string;
  rating?: number;
  feedback?: string;
  confirmedAt?: Date;
  completedAt?: Date;
  cancelledAt?: Date;
  cancelReason?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CourseBookingCreationAttributes
  extends Optional<CourseBookingAttributes, 'id' | 'createdAt' | 'updatedAt' | 'status'> {}

class CourseBooking extends Model<CourseBookingAttributes, CourseBookingCreationAttributes>
  implements CourseBookingAttributes {
  public id!: string;
  public bookingNo!: string;
  public coachId!: string;
  public memberId?: string;
  public customerName!: string;
  public customerPhone!: string;
  public courseType!: CourseType;
  public date!: Date;
  public startTime!: string;
  public endTime!: string;
  public participants!: number;
  public originalPrice!: number;
  public actualPrice!: number;
  public status!: BookingStatus;
  public note?: string;
  public rating?: number;
  public feedback?: string;
  public confirmedAt?: Date;
  public completedAt?: Date;
  public cancelledAt?: Date;
  public cancelReason?: string;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

CourseBooking.init(
  {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    bookingNo: {
      type: DataTypes.STRING(32),
      allowNull: false,
      unique: true,
    },
    coachId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'coaches',
        key: 'id',
      },
    },
    memberId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'members',
        key: 'id',
      },
    },
    customerName: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
    customerPhone: {
      type: DataTypes.STRING(20),
      allowNull: false,
    },
    courseType: {
      type: DataTypes.ENUM('beginner', 'intermediate', 'advanced', 'private'),
      allowNull: false,
    },
    date: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    startTime: {
      type: DataTypes.STRING(10),
      allowNull: false,
    },
    endTime: {
      type: DataTypes.STRING(10),
      allowNull: false,
    },
    participants: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
    },
    originalPrice: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    actualPrice: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM('pending', 'confirmed', 'completed', 'cancelled'),
      allowNull: false,
      defaultValue: 'pending',
    },
    note: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },
    rating: {
      type: DataTypes.INTEGER,
      allowNull: true,
      validate: { min: 1, max: 5 },
    },
    feedback: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    confirmedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    completedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    cancelledAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    cancelReason: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },
  },
  {
    sequelize,
    modelName: 'CourseBooking',
    tableName: 'course_bookings',
    indexes: [
      { fields: ['bookingNo'], unique: true },
      { fields: ['coachId'] },
      { fields: ['memberId'] },
      { fields: ['status'] },
      { fields: ['date'] },
      { fields: ['coachId', 'date', 'status'] },
    ],
  }
);

export default CourseBooking;
