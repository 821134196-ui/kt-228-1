import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '@shared/db/sequelize';

export interface SafetyAcknowledgementAttributes {
  id: string;
  memberId?: string;
  visitorName?: string;
  visitorPhone?: string;
  version: string;
  contentHash: string;
  ipAddress?: string;
  userAgent?: string;
  acknowledgedAt: Date;
}

export interface SafetyAcknowledgementCreationAttributes
  extends Optional<SafetyAcknowledgementAttributes, 'id' | 'acknowledgedAt'> {}

class SafetyAcknowledgement extends Model<SafetyAcknowledgementAttributes, SafetyAcknowledgementCreationAttributes>
  implements SafetyAcknowledgementAttributes {
  public id!: string;
  public memberId?: string;
  public visitorName?: string;
  public visitorPhone?: string;
  public version!: string;
  public contentHash!: string;
  public ipAddress?: string;
  public userAgent?: string;
  public acknowledgedAt!: Date;
}

SafetyAcknowledgement.init(
  {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    memberId: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    visitorName: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    visitorPhone: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
    version: {
      type: DataTypes.STRING(20),
      allowNull: false,
    },
    contentHash: {
      type: DataTypes.STRING(64),
      allowNull: false,
    },
    ipAddress: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    userAgent: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },
    acknowledgedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    sequelize,
    modelName: 'SafetyAcknowledgement',
    tableName: 'safety_acknowledgements',
    updatedAt: false,
    indexes: [{ fields: ['memberId'] }, { fields: ['version'] }, { fields: ['acknowledgedAt'] }],
  }
);

export default SafetyAcknowledgement;
