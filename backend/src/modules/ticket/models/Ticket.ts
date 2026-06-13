import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '@shared/db/sequelize';
import { TicketStatus } from '@shared/types';

export interface TicketAttributes {
  id: string;
  ticketCode: string;
  ticketProductId: string;
  orderNo: string;
  memberId?: string;
  holderName: string;
  holderPhone: string;
  holderIdNumber?: string;
  useDate: Date;
  timeSlot?: string;
  originalPrice: number;
  actualPrice: number;
  insuranceFee: number;
  insuranceInfo?: Record<string, unknown>;
  status: TicketStatus;
  paidAt?: Date;
  expiredAt?: Date;
  refundedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface TicketCreationAttributes
  extends Optional<TicketAttributes, 'id' | 'createdAt' | 'updatedAt' | 'ticketCode' | 'status' | 'insuranceFee'> {}

class Ticket extends Model<TicketAttributes, TicketCreationAttributes>
  implements TicketAttributes {
  public id!: string;
  public ticketCode!: string;
  public ticketProductId!: string;
  public orderNo!: string;
  public memberId?: string;
  public holderName!: string;
  public holderPhone!: string;
  public holderIdNumber?: string;
  public useDate!: Date;
  public timeSlot?: string;
  public originalPrice!: number;
  public actualPrice!: number;
  public insuranceFee!: number;
  public insuranceInfo?: Record<string, unknown>;
  public status!: TicketStatus;
  public paidAt?: Date;
  public expiredAt?: Date;
  public refundedAt?: Date;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Ticket.init(
  {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    ticketCode: {
      type: DataTypes.STRING(32),
      allowNull: false,
      unique: true,
    },
    ticketProductId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'ticket_products',
        key: 'id',
      },
    },
    orderNo: {
      type: DataTypes.STRING(32),
      allowNull: false,
      unique: true,
    },
    memberId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'members',
        key: 'id',
      },
    },
    holderName: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
    holderPhone: {
      type: DataTypes.STRING(20),
      allowNull: false,
    },
    holderIdNumber: {
      type: DataTypes.STRING(30),
      allowNull: true,
    },
    useDate: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    timeSlot: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
    originalPrice: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    actualPrice: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    insuranceFee: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 0,
    },
    insuranceInfo: {
      type: DataTypes.JSONB,
      allowNull: true,
    },
    status: {
      type: DataTypes.ENUM('pending_payment', 'paid', 'used', 'expired', 'refunded'),
      allowNull: false,
      defaultValue: 'pending_payment',
    },
    paidAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    expiredAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    refundedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    sequelize,
    modelName: 'Ticket',
    tableName: 'tickets',
    indexes: [
      { fields: ['ticketCode'], unique: true },
      { fields: ['orderNo'], unique: true },
      { fields: ['memberId'] },
      { fields: ['status'] },
      { fields: ['useDate'] },
      { fields: ['ticketProductId', 'useDate'] },
    ],
  }
);

export default Ticket;
