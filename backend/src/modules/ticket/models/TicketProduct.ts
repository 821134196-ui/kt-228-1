import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '@shared/db/sequelize';
import { TicketType } from '@shared/types';

export interface TicketProductAttributes {
  id: string;
  name: string;
  type: TicketType;
  description?: string;
  basePrice: number;
  timeSlotPricing?: Record<string, number>;
  dailyQuota: number;
  soldCount: number;
  validFrom: Date;
  validTo: Date;
  insuranceIncluded: boolean;
  insurancePrice: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface TicketProductCreationAttributes
  extends Optional<TicketProductAttributes, 'id' | 'createdAt' | 'updatedAt' | 'soldCount' | 'timeSlotPricing' | 'insuranceIncluded' | 'insurancePrice' | 'description'> {}

class TicketProduct extends Model<TicketProductAttributes, TicketProductCreationAttributes>
  implements TicketProductAttributes {
  public id!: string;
  public name!: string;
  public type!: TicketType;
  public description?: string;
  public basePrice!: number;
  public timeSlotPricing?: Record<string, number>;
  public dailyQuota!: number;
  public soldCount!: number;
  public validFrom!: Date;
  public validTo!: Date;
  public insuranceIncluded!: boolean;
  public insurancePrice!: number;
  public isActive!: boolean;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

TicketProduct.init(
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
    type: {
      type: DataTypes.ENUM('day', 'night', 'season'),
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    basePrice: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    timeSlotPricing: {
      type: DataTypes.JSONB,
      allowNull: true,
      defaultValue: {},
    },
    dailyQuota: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 500,
    },
    soldCount: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    validFrom: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    validTo: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    insuranceIncluded: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    insurancePrice: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 0,
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
  },
  {
    sequelize,
    modelName: 'TicketProduct',
    tableName: 'ticket_products',
    indexes: [
      { fields: ['type'] },
      { fields: ['isActive'] },
      { fields: ['validFrom', 'validTo'] },
    ],
  }
);

export default TicketProduct;
