/**
 * Vehicle entity – represents a customer's vehicle.
 * Tracks service history, mileage, and maintenance status.
 */
import mongoose, { Document, Schema, Types } from 'mongoose';
import { VehicleStatus } from '../types/enums';

export interface IVehicle extends Document {
  vehicleId: string;
  make: string;
  modelName: string;
  year: number;
  color: string;
  plate: string;
  vin: string;
  mileage: number;
  owner: Types.ObjectId;      // reference to Customer
  ownerName: string;           // denormalized for quick display
  lastService: Date | null;
  nextDue: Date | null;
  oilType: string;
  services: number;
  status: VehicleStatus;
  createdAt: Date;
  updatedAt: Date;
}

const vehicleSchema = new Schema<IVehicle>(
  {
    vehicleId: { type: String, required: true, unique: true },
    make: { type: String, required: true, trim: true },
    modelName: { type: String, required: true, trim: true },
    year: { type: Number, required: true },
    color: { type: String, default: '' },
    plate: { type: String, required: true, trim: true, uppercase: true },
    vin: { type: String, required: true, trim: true, uppercase: true },
    mileage: { type: Number, default: 0 },
    owner: { type: Schema.Types.ObjectId, ref: 'Customer', required: true },
    ownerName: { type: String, required: true },
    lastService: { type: Date, default: null },
    nextDue: { type: Date, default: null },
    oilType: { type: String, default: '' },
    services: { type: Number, default: 0 },
    status: { type: String, enum: Object.values(VehicleStatus), default: VehicleStatus.Good },
  },
  { timestamps: true },
);

vehicleSchema.index({ make: 'text', modelName: 'text', plate: 'text', vin: 'text', ownerName: 'text' });

export const Vehicle = mongoose.model<IVehicle>('Vehicle', vehicleSchema);
