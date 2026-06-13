import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '@shared/db/sequelize';

export interface TicketRedemptionAttributes {
  id: string;
  ticketId: string;
  ticketCode: string;
  gateId: string;
  gateName?: string;
  redemptionType: 'entry' | 'exit' | 'reentry';
  redeemedAt: Date;
  operatorId?: string;
  deviceInfo?: Record<string, unknown>;
}

export interface TicketRedemptionCreationAttributes
  extends Optional<TicketRedemptionAttributes, 'id' | 'redeemedAt'> {}

class TicketRedemption extends Model<TicketRedemptionAttributes, TicketRedemptionCreationAttributes>
  implements TicketRedemptionAttributes {
  public id!: string;
  public ticketId!: string;
  public ticketCode!: string;
  public gateId!: string;
  public gateName?: string;
  public redemptionType!: 'entry' | 'exit' | 'reentry';
  public redeemedAt!: Date;
  public operatorId?: string;
  public deviceInfo?: Record<string, unknown>;
}

TicketRedemption.init(
  {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    ticketId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'tickets',
        key: 'id',
      },
    },
    ticketCode: {
      type: DataTypes.STRING(32),
      allowNull: false,
    },
    gateId: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
    gateName: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    redemptionType: {
      type: DataTypes.ENUM('entry', 'exit', 'reentry'),
      allowNull: false,
    },
    redeemedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    operatorId: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    deviceInfo: {
      type: DataTypes.JSONB,
      allowNull: true,
    },
  },
  {
    sequelize,
    modelName: 'TicketRedemption',
    tableName: 'ticket_redemptions',
    indexes: [
      { fields: ['ticketId'] },
      { fields: ['ticketCode'] },
      { fields: ['gateId'] },
      { fields: ['redeemedAt'] },
      { fields: ['ticketId', 'redemptionType', 'redeemedAt'] },
    ],
  }
);

export default TicketRedemption;
