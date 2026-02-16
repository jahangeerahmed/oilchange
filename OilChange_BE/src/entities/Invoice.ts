/**
 * Invoice entity – represents a billing record for a completed service.
 * Line items are embedded as subdocuments.
 */
import mongoose, { Document, Schema, Types } from 'mongoose';
import { InvoiceStatus } from '../types/enums';

export interface IInvoiceLineItem {
  desc: string;
  price: number;
}

export interface IInvoice extends Document {
  invoiceId: string;
  customer: Types.ObjectId;
  customerName: string;
  vehicle: Types.ObjectId;
  vehicleDesc: string;
  service: string;
  items: IInvoiceLineItem[];
  subtotal: number;
  tax: number;
  total: number;
  status: InvoiceStatus;
  date: Date;
  payMethod: string;
  notes: string;
  createdAt: Date;
  updatedAt: Date;
}

const lineItemSchema = new Schema<IInvoiceLineItem>(
  {
    desc: { type: String, required: true },
    price: { type: Number, required: true },
  },
  { _id: false },
);

const invoiceSchema = new Schema<IInvoice>(
  {
    invoiceId: { type: String, required: true, unique: true },
    customer: { type: Schema.Types.ObjectId, ref: 'Customer' },
    customerName: { type: String, required: true },
    vehicle: { type: Schema.Types.ObjectId, ref: 'Vehicle' },
    vehicleDesc: { type: String, default: '' },
    service: { type: String, required: true },
    items: { type: [lineItemSchema], default: [] },
    subtotal: { type: Number, default: 0 },
    tax: { type: Number, default: 0 },
    total: { type: Number, default: 0 },
    status: { type: String, enum: Object.values(InvoiceStatus), default: InvoiceStatus.Pending },
    date: { type: Date, default: Date.now },
    payMethod: { type: String, default: '—' },
    notes: { type: String, default: '' },
  },
  { timestamps: true },
);

invoiceSchema.index({ status: 1, date: -1 });
invoiceSchema.index({ customerName: 'text' });

export const Invoice = mongoose.model<IInvoice>('Invoice', invoiceSchema);
