import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '@shared/db/sequelize';

export interface RescueRecordAttributes {
  id: string;
  incidentNo: string;
  memberId?: string;
  victimName: string;
  victimPhone: string;
  slopeId?: string;
  slopeName?: string;
  locationDescription: string;
  incidentType: string;
  severity: 'minor' | 'moderate' | 'severe' | 'critical';
  description: string;
  reportedAt: Date;
  rescuedAt?: Date;
  rescuedBy?: string;
  transportTo: string;
  emergencyContact?: string;
  emergencyPhone?: string;
  status: 'reported' | 'in_progress' | 'resolved' | 'transported';
  resolution?: string;
  medicalReport?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface RescueRecordCreationAttributes
  extends Optional<RescueRecordAttributes, 'id' | 'createdAt' | 'updatedAt' | 'incidentNo' | 'status'> {}

class RescueRecord extends Model<RescueRecordAttributes, RescueRecordCreationAttributes>
  implements RescueRecordAttributes {
  public id!: string;
  public incidentNo!: string;
  public memberId?: string;
  public victimName!: string;
  public victimPhone!: string;
  public slopeId?: string;
  public slopeName?: string;
  public locationDescription!: string;
  public incidentType!: string;
  public severity!: 'minor' | 'moderate' | 'severe' | 'critical';
  public description!: string;
  public reportedAt!: Date;
  public rescuedAt?: Date;
  public rescuedBy?: string;
  public transportTo!: string;
  public emergencyContact?: string;
  public emergencyPhone?: string;
  public status!: 'reported' | 'in_progress' | 'resolved' | 'transported';
  public resolution?: string;
  public medicalReport?: string;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

RescueRecord.init(
  {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    incidentNo: {
      type: DataTypes.STRING(32),
      allowNull: false,
      unique: true,
    },
    memberId: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    victimName: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
    victimPhone: {
      type: DataTypes.STRING(20),
      allowNull: false,
    },
    slopeId: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    slopeName: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    locationDescription: {
      type: DataTypes.STRING(500),
      allowNull: false,
    },
    incidentType: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
    severity: {
      type: DataTypes.ENUM('minor', 'moderate', 'severe', 'critical'),
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    reportedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    rescuedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    rescuedBy: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    transportTo: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    emergencyContact: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    emergencyPhone: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
    status: {
      type: DataTypes.ENUM('reported', 'in_progress', 'resolved', 'transported'),
      allowNull: false,
      defaultValue: 'reported',
    },
    resolution: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    medicalReport: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  },
  {
    sequelize,
    modelName: 'RescueRecord',
    tableName: 'rescue_records',
    indexes: [
      { fields: ['incidentNo'], unique: true },
      { fields: ['memberId'] },
      { fields: ['status'] },
      { fields: ['severity'] },
      { fields: ['reportedAt'] },
    ],
  }
);

export default RescueRecord;
