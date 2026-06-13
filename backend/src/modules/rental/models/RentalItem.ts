import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '@shared/db/sequelize';
import { RentalCategory, RentalStatus } from '@shared/types';

export interface RentalItemAttributes {
  id: string;
  sku: string;
  name: string;
  category: RentalCategory;
  brand?: string;
  size: string;
  sizeLabel: string;
  gender?: 'male' | 'female' | 'unisex';
  dailyRate: number;
  depositAmount: number;
  status: RentalStatus;
  condition: string;
  lastMaintenance?: Date;
  lastRentedAt?: Date;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface RentalItemCreationAttributes
  extends Optional<RentalItemAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

class RentalItem extends Model<RentalItemAttributes, RentalItemCreationAttributes>
  implements RentalItemAttributes {
  public id!: string;
  public sku!: string;
  public name!: string;
  public category!: RentalCategory;
  public brand?: string;
  public size!: string;
  public sizeLabel!: string;
  public gender?: 'male' | 'female' | 'unisex';
  public dailyRate!: number;
  public depositAmount!: number;
  public status!: RentalStatus;
  public condition!: string;
  public lastMaintenance?: Date;
  public lastRentedAt?: Date;
  public notes?: string;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

RentalItem.init(
  {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    sku: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true,
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    category: {
      type: DataTypes.ENUM('ski', 'snowboard', 'boots', 'helmet', 'goggles', 'gloves', 'clothing'),
      allowNull: false,
    },
    brand: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    size: {
      type: DataTypes.STRING(20),
      allowNull: false,
    },
    sizeLabel: {
      type: DataTypes.STRING(30),
      allowNull: false,
    },
    gender: {
      type: DataTypes.ENUM('male', 'female', 'unisex'),
      allowNull: true,
    },
    dailyRate: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    depositAmount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM('available', 'rented', 'maintenance', 'damaged'),
      allowNull: false,
      defaultValue: 'available',
    },
    condition: {
      type: DataTypes.STRING(50),
      allowNull: false,
      defaultValue: 'good',
    },
    lastMaintenance: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    lastRentedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  },
  {
    sequelize,
    modelName: 'RentalItem',
    tableName: 'rental_items',
    indexes: [
      { fields: ['sku'], unique: true },
      { fields: ['category'] },
      { fields: ['status'] },
      { fields: ['size'] },
      { fields: ['category', 'status', 'size'] },
    ],
  }
);

export default RentalItem;
