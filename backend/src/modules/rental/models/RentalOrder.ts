import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '@shared/db/sequelize';
import { RentalOrderStatus } from '@shared/types';

export interface RentalOrderAttributes {
  id: string;
  orderNo: string;
  memberId?: string;
  customerName: string;
  customerPhone: string;
  customerIdNumber?: string;
  ticketId?: string;
  rentalStart: Date;
  rentalEnd: Date;
  totalDays: number;
  totalItems: number;
  subtotal: number;
  totalDeposit: number;
  totalAmount: number;
  actualPaid: number;
  depositReturned: boolean;
  depositReturnedAt?: Date;
  status: RentalOrderStatus;
  notes?: string;
  damageReport?: string;
  damageFee: number;
  pickedUpAt?: Date;
  returnedAt?: Date;
  pickupOperatorId?: string;
  returnOperatorId?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface RentalOrderCreationAttributes
  extends Optional<RentalOrderAttributes, 'id' | 'createdAt' | 'updatedAt' | 'status' | 'depositReturned' | 'damageFee' | 'totalItems'> {}

class RentalOrder extends Model<RentalOrderAttributes, RentalOrderCreationAttributes>
  implements RentalOrderAttributes {
  public id!: string;
  public orderNo!: string;
  public memberId?: string;
  public customerName!: string;
  public customerPhone!: string;
  public customerIdNumber?: string;
  public ticketId?: string;
  public rentalStart!: Date;
  public rentalEnd!: Date;
  public totalDays!: number;
  public totalItems!: number;
  public subtotal!: number;
  public totalDeposit!: number;
  public totalAmount!: number;
  public actualPaid!: number;
  public depositReturned!: boolean;
  public depositReturnedAt?: Date;
  public status!: RentalOrderStatus;
  public notes?: string;
  public damageReport?: string;
  public damageFee!: number;
  public pickedUpAt?: Date;
  public returnedAt?: Date;
  public pickupOperatorId?: string;
  public returnOperatorId?: string;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

RentalOrder.init(
  {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    orderNo: {
      type: DataTypes.STRING(32),
      allowNull: false,
      unique: true,
    },
    memberId: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    customerName: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
    customerPhone: {
      type: DataTypes.STRING(20),
      allowNull: false,
    },
    customerIdNumber: {
      type: DataTypes.STRING(30),
      allowNull: true,
    },
    ticketId: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    rentalStart: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    rentalEnd: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    totalDays: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    totalItems: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    subtotal: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 0,
    },
    totalDeposit: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 0,
    },
    totalAmount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 0,
    },
    actualPaid: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 0,
    },
    depositReturned: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    depositReturnedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    status: {
      type: DataTypes.ENUM('pending', 'picked_up', 'returned', 'overdue'),
      allowNull: false,
      defaultValue: 'pending',
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    damageReport: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    damageFee: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 0,
    },
    pickedUpAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    returnedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    pickupOperatorId: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    returnOperatorId: {
      type: DataTypes.UUID,
      allowNull: true,
    },
  },
  {
    sequelize,
    modelName: 'RentalOrder',
    tableName: 'rental_orders',
    indexes: [
      { fields: ['orderNo'], unique: true },
      { fields: ['memberId'] },
      { fields: ['status'] },
      { fields: ['rentalStart', 'rentalEnd'] },
    ],
  }
);

export default RentalOrder;
