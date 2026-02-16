/**
 * Customer entity – represents a customer of the oil change shop.
 * Tracks loyalty tier, visit history, and spending.
 */
import mongoose, { Document, Schema } from 'mongoose';
import { CustomerStatus, LoyaltyTier } from '../types/enums';

export interface ICustomer extends Document {
  customerId: string;
  name: string;
  email: string;
  phone: string;
  vehicles: number;
  totalSpent: number;
  visits: number;
  lastVisit: Date | null;
  status: CustomerStatus;
  joinDate: Date;
  loyaltyTier: LoyaltyTier;
  notes: string;
  createdAt: Date;
  updatedAt: Date;
}

const customerSchema = new Schema<ICustomer>(
  {
    customerId: { type: String, required: true, unique: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    phone: { type: String, required: true, trim: true },
    vehicles: { type: Number, default: 0 },
    totalSpent: { type: Number, default: 0 },
    visits: { type: Number, default: 0 },
    lastVisit: { type: Date, default: null },
    status: { type: String, enum: Object.values(CustomerStatus), default: CustomerStatus.Active },
    joinDate: { type: Date, default: Date.now },
    loyaltyTier: { type: String, enum: Object.values(LoyaltyTier), default: LoyaltyTier.Bronze },
    notes: { type: String, default: '' },
  },
  { timestamps: true },
);

// Index for search queries on name, email, phone
customerSchema.index({ name: 'text', email: 'text', phone: 'text' });

export const Customer = mongoose.model<ICustomer>('Customer', customerSchema);
