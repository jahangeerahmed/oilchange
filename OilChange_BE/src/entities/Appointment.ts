/**
 * Appointment entity – schedules a customer visit for a service.
 * Flows through: scheduled → confirmed → in-progress → completed.
 */
import mongoose, { Document, Schema, Types } from 'mongoose';
import { AppointmentStatus, Priority } from '../types/enums';

export interface IAppointment extends Document {
  appointmentId: string;
  customer: Types.ObjectId;
  customerName: string;
  phone: string;
  email: string;
  vehicle: Types.ObjectId;
  vehicleDesc: string;         // e.g. "2022 Toyota Camry"
  vin: string;
  mileage: string;
  service: string;             // service type name
  date: Date;
  time: string;                // "09:00 AM"
  duration: string;            // "30 min"
  status: AppointmentStatus;
  tech: string;                // technician name
  bay: string;
  price: number;
  notes: string;
  priority: Priority;
  createdAt: Date;
  updatedAt: Date;
}

const appointmentSchema = new Schema<IAppointment>(
  {
    appointmentId: { type: String, required: true, unique: true },
    customer: { type: Schema.Types.ObjectId, ref: 'Customer', required: true },
    customerName: { type: String, required: true },
    phone: { type: String, default: '' },
    email: { type: String, default: '' },
    vehicle: { type: Schema.Types.ObjectId, ref: 'Vehicle' },
    vehicleDesc: { type: String, default: '' },
    vin: { type: String, default: '' },
    mileage: { type: String, default: '' },
    service: { type: String, required: true },
    date: { type: Date, required: true },
    time: { type: String, required: true },
    duration: { type: String, default: '30 min' },
    status: {
      type: String,
      enum: Object.values(AppointmentStatus),
      default: AppointmentStatus.Scheduled,
    },
    tech: { type: String, default: '' },
    bay: { type: String, default: '' },
    price: { type: Number, default: 0 },
    notes: { type: String, default: '' },
    priority: { type: String, enum: Object.values(Priority), default: Priority.Normal },
  },
  { timestamps: true },
);

appointmentSchema.index({ date: 1, status: 1 });
appointmentSchema.index({ customerName: 'text', vehicleDesc: 'text' });

export const Appointment = mongoose.model<IAppointment>('Appointment', appointmentSchema);
