/**
 * WorkOrder entity – represents an active service job in the shop.
 * Flows through: pending → progress → qc → completed.
 */
import mongoose, { Document, Schema, Types } from 'mongoose';
import { WorkOrderStage, Priority } from '../types/enums';

export interface IWorkOrder extends Document {
  workOrderId: string;
  customer: Types.ObjectId;
  customerName: string;
  phone: string;
  email: string;
  vehicle: Types.ObjectId;
  vehicleDesc: string;
  vin: string;
  mileage: string;
  service: string;
  amount: number;
  time: string;
  tech: string;
  bay: string;
  priority: Priority;
  notes: string;
  progress: number;            // 0–100, used primarily in "progress" stage
  stage: WorkOrderStage;
  completedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const workOrderSchema = new Schema<IWorkOrder>(
  {
    workOrderId: { type: String, required: true, unique: true },
    customer: { type: Schema.Types.ObjectId, ref: 'Customer' },
    customerName: { type: String, required: true },
    phone: { type: String, default: '' },
    email: { type: String, default: '' },
    vehicle: { type: Schema.Types.ObjectId, ref: 'Vehicle' },
    vehicleDesc: { type: String, default: '' },
    vin: { type: String, default: '' },
    mileage: { type: String, default: '' },
    service: { type: String, required: true },
    amount: { type: Number, default: 0 },
    time: { type: String, default: '' },
    tech: { type: String, default: '' },
    bay: { type: String, default: '' },
    priority: { type: String, enum: Object.values(Priority), default: Priority.Normal },
    notes: { type: String, default: '' },
    progress: { type: Number, default: 0, min: 0, max: 100 },
    stage: {
      type: String,
      enum: Object.values(WorkOrderStage),
      default: WorkOrderStage.Pending,
    },
    completedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

workOrderSchema.index({ stage: 1, createdAt: -1 });

export const WorkOrder = mongoose.model<IWorkOrder>('WorkOrder', workOrderSchema);
