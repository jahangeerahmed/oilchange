/**
 * ServicePricing entity – defines available oil change service packages and their pricing.
 */
import mongoose, { Document, Schema } from 'mongoose';
import { ServiceCategory } from '../types/enums';

export interface IServicePricing extends Document {
  servicePricingId: string;
  name: string;
  category: ServiceCategory;
  price: number;
  duration: string;
  includes: string[];
  popular: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const servicePricingSchema = new Schema<IServicePricing>(
  {
    servicePricingId: { type: String, required: true, unique: true },
    name: { type: String, required: true, trim: true },
    category: { type: String, enum: Object.values(ServiceCategory), required: true },
    price: { type: Number, required: true, min: 0 },
    duration: { type: String, required: true },
    includes: { type: [String], default: [] },
    popular: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export const ServicePricing = mongoose.model<IServicePricing>('ServicePricing', servicePricingSchema);
