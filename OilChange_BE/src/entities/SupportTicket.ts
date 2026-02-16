/**
 * SupportTicket entity – simple customer/staff support requests.
 */
import mongoose, { Document, Schema } from 'mongoose';

export interface ISupportTicket extends Document {
  subject: string;
  message: string;
  submittedBy: mongoose.Types.ObjectId;
  status: 'open' | 'closed';
  createdAt: Date;
  updatedAt: Date;
}

const supportTicketSchema = new Schema<ISupportTicket>(
  {
    subject: { type: String, required: true },
    message: { type: String, required: true },
    submittedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    status: { type: String, enum: ['open', 'closed'], default: 'open' },
  },
  { timestamps: true },
);

export const SupportTicket = mongoose.model<ISupportTicket>('SupportTicket', supportTicketSchema);
