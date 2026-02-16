/**
 * Employee entity – represents a shop staff member or technician.
 * Tracks performance metrics, certifications, and scheduling.
 */
import mongoose, { Document, Schema } from 'mongoose';
import { EmployeeRole, EmployeeStatus } from '../types/enums';

export interface IEmployee extends Document {
  employeeId: string;
  name: string;
  role: EmployeeRole;
  phone: string;
  email: string;
  hireDate: Date;
  servicesThisMonth: number;
  rating: number;
  avgTime: string;
  status: EmployeeStatus;
  avatar: string;
  specialty: string;
  certifications: string[];
  shift: string;
  createdAt: Date;
  updatedAt: Date;
}

const employeeSchema = new Schema<IEmployee>(
  {
    employeeId: { type: String, required: true, unique: true },
    name: { type: String, required: true, trim: true },
    role: { type: String, enum: Object.values(EmployeeRole), required: true },
    phone: { type: String, default: '' },
    email: { type: String, default: '', lowercase: true },
    hireDate: { type: Date, default: Date.now },
    servicesThisMonth: { type: Number, default: 0 },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    avgTime: { type: String, default: 'N/A' },
    status: { type: String, enum: Object.values(EmployeeStatus), default: EmployeeStatus.Active },
    avatar: { type: String, default: '👤' },
    specialty: { type: String, default: '' },
    certifications: { type: [String], default: [] },
    shift: { type: String, default: '' },
  },
  { timestamps: true },
);

export const Employee = mongoose.model<IEmployee>('Employee', employeeSchema);
