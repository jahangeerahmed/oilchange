/**
 * Settings entities – singleton documents for business info, appearance, and notifications.
 */
import mongoose, { Document, Schema } from 'mongoose';
import { Theme } from '../types/enums';

// ─── Business Info ───────────────────────────────────────────────────
export interface IBusinessInfo extends Document {
  name: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  phone: string;
  email: string;
  website: string;
  taxId: string;
  hours: string;
}

const businessInfoSchema = new Schema<IBusinessInfo>(
  {
    name: { type: String, default: 'QuickLube Pro Auto Care' },
    address: { type: String, default: '' },
    city: { type: String, default: '' },
    state: { type: String, default: '' },
    zip: { type: String, default: '' },
    phone: { type: String, default: '' },
    email: { type: String, default: '' },
    website: { type: String, default: '' },
    taxId: { type: String, default: '' },
    hours: { type: String, default: 'Mon-Fri 7AM-6PM, Sat 8AM-4PM' },
  },
  { timestamps: true },
);

export const BusinessInfo = mongoose.model<IBusinessInfo>('BusinessInfo', businessInfoSchema);

// ─── Appearance Settings ─────────────────────────────────────────────
export interface IAppearanceSettings extends Document {
  userId: mongoose.Types.ObjectId;
  theme: Theme;
  accentColor: string;
  sidebarPosition: 'left' | 'right';
  compactMode: boolean;
  animations: boolean;
}

const appearanceSettingsSchema = new Schema<IAppearanceSettings>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    theme: { type: String, enum: Object.values(Theme), default: Theme.Dark },
    accentColor: { type: String, default: '#3b82f6' },
    sidebarPosition: { type: String, enum: ['left', 'right'], default: 'left' },
    compactMode: { type: Boolean, default: false },
    animations: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export const AppearanceSettings = mongoose.model<IAppearanceSettings>(
  'AppearanceSettings',
  appearanceSettingsSchema,
);

// ─── Notification Preferences ────────────────────────────────────────
export interface INotificationPreferences extends Document {
  userId: mongoose.Types.ObjectId;
  newAppointmentBooked: boolean;
  serviceCompleted: boolean;
  lowInventoryAlert: boolean;
  invoicePaymentReceived: boolean;
  employeeClocksInOut: boolean;
  customerFeedback: boolean;
  dailySummary: boolean;
  systemUpdates: boolean;
}

const notificationPreferencesSchema = new Schema<INotificationPreferences>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    newAppointmentBooked: { type: Boolean, default: true },
    serviceCompleted: { type: Boolean, default: true },
    lowInventoryAlert: { type: Boolean, default: true },
    invoicePaymentReceived: { type: Boolean, default: true },
    employeeClocksInOut: { type: Boolean, default: false },
    customerFeedback: { type: Boolean, default: true },
    dailySummary: { type: Boolean, default: true },
    systemUpdates: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export const NotificationPreferences = mongoose.model<INotificationPreferences>(
  'NotificationPreferences',
  notificationPreferencesSchema,
);
