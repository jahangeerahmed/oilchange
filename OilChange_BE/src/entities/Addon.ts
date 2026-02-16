/**
 * Addon entity – optional add-on services (tire rotation, fluid top-off, etc.)
 */
import mongoose, { Document, Schema } from 'mongoose';

export interface IAddon extends Document {
  name: string;
  price: number;
  icon: string;
  createdAt: Date;
  updatedAt: Date;
}

const addonSchema = new Schema<IAddon>(
  {
    name: { type: String, required: true, trim: true, unique: true },
    price: { type: Number, required: true, min: 0 },
    icon: { type: String, default: '🔧' },
  },
  { timestamps: true },
);

export const Addon = mongoose.model<IAddon>('Addon', addonSchema);
