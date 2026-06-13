import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '@shared/db/sequelize';
import { SlopeDifficulty, SlopeStatus } from '@shared/types';

export interface SlopeAttributes {
  id: string;
  name: string;
  code: string;
  difficulty: SlopeDifficulty;
  length: number;
  elevation: number;
  description?: string;
  status: SlopeStatus;
  snowCondition: string;
  snowDepth: number;
  temperature: number;
  groomed: boolean;
  hasLift: boolean;
  warningMessage?: string;
  statusUpdatedAt: Date;
  lastCheckedAt: Date;
  isOpen: boolean;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface SlopeCreationAttributes
  extends Optional<SlopeAttributes, 'id' | 'createdAt' | 'updatedAt' | 'isOpen' | 'sortOrder' | 'warningMessage'> {}

class Slope extends Model<SlopeAttributes, SlopeCreationAttributes>
  implements SlopeAttributes {
  public id!: string;
  public name!: string;
  public code!: string;
  public difficulty!: SlopeDifficulty;
  public length!: number;
  public elevation!: number;
  public description?: string;
  public status!: SlopeStatus;
  public snowCondition!: string;
  public snowDepth!: number;
  public temperature!: number;
  public groomed!: boolean;
  public hasLift!: boolean;
  public warningMessage?: string;
  public statusUpdatedAt!: Date;
  public lastCheckedAt!: Date;
  public isOpen!: boolean;
  public sortOrder!: number;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Slope.init(
  {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    code: {
      type: DataTypes.STRING(20),
      allowNull: false,
      unique: true,
    },
    difficulty: {
      type: DataTypes.ENUM('beginner', 'intermediate', 'advanced', 'expert'),
      allowNull: false,
    },
    length: {
      type: DataTypes.INTEGER,
      allowNull: false,
      comment: 'length in meters',
    },
    elevation: {
      type: DataTypes.INTEGER,
      allowNull: false,
      comment: 'elevation in meters',
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    status: {
      type: DataTypes.ENUM('open', 'closed', 'maintenance', 'warning'),
      allowNull: false,
      defaultValue: 'open',
    },
    snowCondition: {
      type: DataTypes.STRING(50),
      allowNull: false,
      defaultValue: 'good',
    },
    snowDepth: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      comment: 'snow depth in cm',
    },
    temperature: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: false,
      defaultValue: 0,
    },
    groomed: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
    hasLift: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
    warningMessage: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },
    statusUpdatedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    lastCheckedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    isOpen: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
    sortOrder: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
  },
  {
    sequelize,
    modelName: 'Slope',
    tableName: 'slopes',
    indexes: [
      { fields: ['code'], unique: true },
      { fields: ['difficulty'] },
      { fields: ['status'] },
      { fields: ['isOpen'] },
      { fields: ['sortOrder'] },
    ],
  }
);

export default Slope;
