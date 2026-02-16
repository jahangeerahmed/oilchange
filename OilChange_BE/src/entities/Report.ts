/**
 * Report entities – report types, generated reports, and scheduled reports.
 */
import mongoose, { Document, Schema } from 'mongoose';
import { ReportCategory, ReportFormat } from '../types/enums';

// ─── Report Type (template definitions) ─────────────────────────────
export interface IReportType extends Document {
  reportTypeId: string;
  name: string;
  icon: string;
  description: string;
  category: ReportCategory;
  lastGenerated: Date | null;
  format: string;
}

const reportTypeSchema = new Schema<IReportType>(
  {
    reportTypeId: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    icon: { type: String, default: '📊' },
    description: { type: String, default: '' },
    category: { type: String, enum: Object.values(ReportCategory), required: true },
    lastGenerated: { type: Date, default: null },
    format: { type: String, default: 'PDF' },
  },
  { timestamps: true },
);

export const ReportType = mongoose.model<IReportType>('ReportType', reportTypeSchema);

// ─── Generated Report (execution records) ───────────────────────────
export interface IGeneratedReport extends Document {
  name: string;
  type: string;
  date: Date;
  size: string;
  format: ReportFormat;
  status: string;
}

const generatedReportSchema = new Schema<IGeneratedReport>(
  {
    name: { type: String, required: true },
    type: { type: String, required: true },
    date: { type: Date, default: Date.now },
    size: { type: String, default: '0 KB' },
    format: { type: String, enum: Object.values(ReportFormat), default: ReportFormat.PDF },
    status: { type: String, default: 'ready' },
  },
  { timestamps: true },
);

export const GeneratedReport = mongoose.model<IGeneratedReport>('GeneratedReport', generatedReportSchema);

// ─── Scheduled Report ────────────────────────────────────────────────
export interface IScheduledReport extends Document {
  report: string;
  frequency: string;
  time: string;
  recipients: string;
  active: boolean;
}

const scheduledReportSchema = new Schema<IScheduledReport>(
  {
    report: { type: String, required: true },
    frequency: { type: String, required: true },
    time: { type: String, required: true },
    recipients: { type: String, required: true },
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export const ScheduledReport = mongoose.model<IScheduledReport>('ScheduledReport', scheduledReportSchema);
