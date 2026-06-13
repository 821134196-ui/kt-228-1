import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '@shared/db/sequelize';

export interface RentalOrderItemAttributes {
  id: string;
  rentalOrderId: string;
  rentalItemId: string;
  itemName: string;
  itemCategory: string;
  itemSize: string;
  dailyRate: number;
  depositAmount: number;
  days: number;
  lineTotal: number;
  conditionOnPickup?: string;
  conditionOnReturn?: string;
  returned: boolean;
  returnedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface RentalOrderItemCreationAttributes
  extends Optional<RentalOrderItemAttributes, 'id' | 'createdAt' | 'updatedAt' | 'returned'> {}

class RentalOrderItem extends Model<RentalOrderItemAttributes, RentalOrderItemCreationAttributes>
  implements RentalOrderItemAttributes {
  public id!: string;
  public rentalOrderId!: string;
  public rentalItemId!: string;
  public itemName!: string;
  public itemCategory!: string;
  public itemSize!: string;
  public dailyRate!: number;
  public depositAmount!: number;
  public days!: number;
  public lineTotal!: number;
  public conditionOnPickup?: string;
  public conditionOnReturn?: string;
  public returned!: boolean;
  public returnedAt?: Date;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

RentalOrderItem.init(
  {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    rentalOrderId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'rental_orders',
        key: 'id',
      },
    },
    rentalItemId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'rental_items',
        key: 'id',
      },
    },
    itemName: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    itemCategory: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
    itemSize: {
      type: DataTypes.STRING(20),
      allowNull: false,
    },
    dailyRate: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    depositAmount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    days: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    lineTotal: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    conditionOnPickup: {
      type: DataTypes.STRING(200),
      allowNull: true,
    },
    conditionOnReturn: {
      type: DataTypes.STRING(200),
      allowNull: true,
    },
    returned: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    returnedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    sequelize,
    modelName: 'RentalOrderItem',
    tableName: 'rental_order_items',
    indexes: [
      { fields: ['rentalOrderId'] },
      { fields: ['rentalItemId'] },
      { fields: ['returned'] },
    ],
  }
);

export default RentalOrderItem;
