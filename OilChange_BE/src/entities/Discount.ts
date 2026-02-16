/**
 * Discount entity – promotional discount codes and rules.
 */
import mongoose, { Document, Schema } from 'mongoose';
import { DiscountType } from '../types/enums';

export interface IDiscount extends Document {
  name: string;
  code: string;
  discount: string;      // display value, e.g. "10% Off" or "$10 Off"
  type: DiscountType;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const discountSchema = new Schema<IDiscount>(
  {
    name: { type: String, required: true, trim: true },
    code: { type: String, required: true, trim: true, uppercase: true, unique: true },
    discount: { type: String, required: true },
    type: { type: String, enum: Object.values(DiscountType), required: true },
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export const Discount = mongoose.model<IDiscount>('Discount', discountSchema);
