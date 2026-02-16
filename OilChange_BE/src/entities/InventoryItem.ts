/**
 * InventoryItem entity – tracks shop supplies, oils, filters, parts.
 * Stock status is computed from current stock vs. minimum threshold.
 */
import mongoose, { Document, Schema } from 'mongoose';
import { InventoryCategory, StockStatus } from '../types/enums';

export interface IInventoryItem extends Document {
  itemId: string;
  name: string;
  category: InventoryCategory;
  unit: string;
  stock: number;
  minStock: number;
  maxStock: number;
  price: number;
  supplier: string;
  lastRestock: Date | null;
  status: StockStatus;
  createdAt: Date;
  updatedAt: Date;
}

const inventoryItemSchema = new Schema<IInventoryItem>(
  {
    itemId: { type: String, required: true, unique: true },
    name: { type: String, required: true, trim: true },
    category: { type: String, enum: Object.values(InventoryCategory), required: true },
    unit: { type: String, required: true },
    stock: { type: Number, required: true, min: 0 },
    minStock: { type: Number, required: true, min: 0 },
    maxStock: { type: Number, default: 0 },
    price: { type: Number, required: true, min: 0 },
    supplier: { type: String, default: '' },
    lastRestock: { type: Date, default: null },
    status: { type: String, enum: Object.values(StockStatus), default: StockStatus.Ok },
  },
  { timestamps: true },
);

/** Recompute stock status before each save based on threshold ratios */
inventoryItemSchema.pre('save', function (next) {
  this.status = computeStockStatus(this.stock, this.minStock);
  next();
});

/** Determines stock status: critical if ≤ 25% of min, low if ≤ min, ok otherwise */
export function computeStockStatus(stock: number, minStock: number): StockStatus {
  if (stock <= minStock * 0.25) return StockStatus.Critical;
  if (stock <= minStock) return StockStatus.Low;
  return StockStatus.Ok;
}

inventoryItemSchema.index({ name: 'text' });

export const InventoryItem = mongoose.model<IInventoryItem>('InventoryItem', inventoryItemSchema);
