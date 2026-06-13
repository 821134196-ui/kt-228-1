import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '@shared/db/sequelize';

export interface MemberPointsLogAttributes {
  id: string;
  memberId: string;
  type: 'earn' | 'spend' | 'expire' | 'adjust';
  points: number;
  balanceAfter: number;
  description: string;
  sourceType?: string;
  sourceId?: string;
  operatorId?: string;
  createdAt: Date;
}

export interface MemberPointsLogCreationAttributes
  extends Optional<MemberPointsLogAttributes, 'id' | 'createdAt'> {}

class MemberPointsLog extends Model<MemberPointsLogAttributes, MemberPointsLogCreationAttributes>
  implements MemberPointsLogAttributes {
  public id!: string;
  public memberId!: string;
  public type!: 'earn' | 'spend' | 'expire' | 'adjust';
  public points!: number;
  public balanceAfter!: number;
  public description!: string;
  public sourceType?: string;
  public sourceId?: string;
  public operatorId?: string;
  public readonly createdAt!: Date;
}

MemberPointsLog.init(
  {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    memberId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'members', key: 'id' },
    },
    type: {
      type: DataTypes.ENUM('earn', 'spend', 'expire', 'adjust'),
      allowNull: false,
    },
    points: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    balanceAfter: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    description: {
      type: DataTypes.STRING(500),
      allowNull: false,
    },
    sourceType: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    sourceId: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    operatorId: {
      type: DataTypes.UUID,
      allowNull: true,
    },
  },
  {
    sequelize,
    modelName: 'MemberPointsLog',
    tableName: 'member_points_logs',
    updatedAt: false,
    indexes: [{ fields: ['memberId'] }, { fields: ['type'] }, { fields: ['createdAt'] }],
  }
);

export default MemberPointsLog;
