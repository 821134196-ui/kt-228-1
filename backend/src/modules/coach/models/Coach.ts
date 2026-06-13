import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '@shared/db/sequelize';
import { CoachLevel } from '@shared/types';

export interface CoachAttributes {
  id: string;
  userId: string;
  name: string;
  avatar?: string;
  phone: string;
  level: CoachLevel;
  specialties: string[];
  bio?: string;
  certifications?: string[];
  hourlyRate: number;
  rating: number;
  totalSessions: number;
  status: 'active' | 'inactive' | 'on_leave';
  hireDate: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface CoachCreationAttributes
  extends Optional<CoachAttributes, 'id' | 'createdAt' | 'updatedAt' | 'rating' | 'totalSessions' | 'status'> {}

class Coach extends Model<CoachAttributes, CoachCreationAttributes>
  implements CoachAttributes {
  public id!: string;
  public userId!: string;
  public name!: string;
  public avatar?: string;
  public phone!: string;
  public level!: CoachLevel;
  public specialties!: string[];
  public bio?: string;
  public certifications?: string[];
  public hourlyRate!: number;
  public rating!: number;
  public totalSessions!: number;
  public status!: 'active' | 'inactive' | 'on_leave';
  public hireDate!: Date;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Coach.init(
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
    name: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
    avatar: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    phone: {
      type: DataTypes.STRING(20),
      allowNull: false,
    },
    level: {
      type: DataTypes.ENUM('L1', 'L2', 'L3', 'L4'),
      allowNull: false,
    },
    specialties: {
      type: DataTypes.ARRAY(DataTypes.STRING),
      allowNull: false,
      defaultValue: [],
    },
    bio: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    certifications: {
      type: DataTypes.ARRAY(DataTypes.STRING),
      allowNull: true,
      defaultValue: [],
    },
    hourlyRate: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    rating: {
      type: DataTypes.DECIMAL(2, 1),
      allowNull: false,
      defaultValue: 5.0,
    },
    totalSessions: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    status: {
      type: DataTypes.ENUM('active', 'inactive', 'on_leave'),
      allowNull: false,
      defaultValue: 'active',
    },
    hireDate: {
      type: DataTypes.DATE,
      allowNull: false,
    },
  },
  {
    sequelize,
    modelName: 'Coach',
    tableName: 'coaches',
    indexes: [
      { fields: ['userId'], unique: true },
      { fields: ['level'] },
      { fields: ['status'] },
      { fields: ['rating'] },
    ],
  }
);

export default Coach;
