import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '@shared/db/sequelize';
import { MemberLevel } from '@shared/types';

export interface MemberAttributes {
  id: string;
  userId: string;
  memberNo: string;
  name: string;
  phone: string;
  email?: string;
  avatar?: string;
  idNumber?: string;
  level: MemberLevel;
  points: number;
  totalPoints: number;
  balance: number;
  totalSpent: number;
  totalVisits: number;
  totalSkiHours: number;
  emergencyContact?: string;
  emergencyPhone?: string;
  safetyAcknowledged: boolean;
  safetyAcknowledgedAt?: Date;
  joinedAt: Date;
  lastVisit?: Date;
  status: 'active' | 'inactive' | 'suspended';
  createdAt: Date;
  updatedAt: Date;
}

export interface MemberCreationAttributes
  extends Optional<MemberAttributes, 'id' | 'createdAt' | 'updatedAt' | 'memberNo' | 'level' | 'points' | 'totalPoints' | 'balance' | 'totalSpent' | 'totalVisits' | 'totalSkiHours' | 'safetyAcknowledged' | 'status'> {}

class Member extends Model<MemberAttributes, MemberCreationAttributes>
  implements MemberAttributes {
  public id!: string;
  public userId!: string;
  public memberNo!: string;
  public name!: string;
  public phone!: string;
  public email?: string;
  public avatar?: string;
  public idNumber?: string;
  public level!: MemberLevel;
  public points!: number;
  public totalPoints!: number;
  public balance!: number;
  public totalSpent!: number;
  public totalVisits!: number;
  public totalSkiHours!: number;
  public emergencyContact?: string;
  public emergencyPhone?: string;
  public safetyAcknowledged!: boolean;
  public safetyAcknowledgedAt?: Date;
  public joinedAt!: Date;
  public lastVisit?: Date;
  public status!: 'active' | 'inactive' | 'suspended';
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Member.init(
  {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      unique: true,
    },
    memberNo: {
      type: DataTypes.STRING(20),
      allowNull: false,
      unique: true,
    },
    name: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
    phone: {
      type: DataTypes.STRING(20),
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    avatar: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    idNumber: {
      type: DataTypes.STRING(30),
      allowNull: true,
    },
    level: {
      type: DataTypes.ENUM('bronze', 'silver', 'gold', 'platinum', 'diamond'),
      allowNull: false,
      defaultValue: 'bronze',
    },
    points: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    totalPoints: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    balance: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
      defaultValue: 0,
    },
    totalSpent: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
      defaultValue: 0,
    },
    totalVisits: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    totalSkiHours: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    emergencyContact: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    emergencyPhone: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
    safetyAcknowledged: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    safetyAcknowledgedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    joinedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    lastVisit: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    status: {
      type: DataTypes.ENUM('active', 'inactive', 'suspended'),
      allowNull: false,
      defaultValue: 'active',
    },
  },
  {
    sequelize,
    modelName: 'Member',
    tableName: 'members',
    indexes: [
      { fields: ['userId'], unique: true },
      { fields: ['memberNo'], unique: true },
      { fields: ['phone'] },
      { fields: ['level'] },
      { fields: ['status'] },
    ],
  }
);

export default Member;
