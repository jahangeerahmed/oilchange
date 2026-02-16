/**
 * Centralized enumerations for the Oil Change Management System.
 * Keeps magic strings out of the codebase and provides type-safe constants.
 */

// ─── Authentication & User Roles ─────────────────────────────────────
export enum UserRole {
  Administrator = 'Administrator',
  Manager = 'Manager',
  Staff = 'Staff',
  Technician = 'Technician',
  Receptionist = 'Receptionist',
}

// ─── Employee Roles (operational roles within the shop) ──────────────
export enum EmployeeRole {
  StoreManager = 'Store Manager',
  LeadTechnician = 'Lead Technician',
  SeniorTechnician = 'Senior Technician',
  Technician = 'Technician',
  ApprenticeTechnician = 'Apprentice Technician',
  ServiceAdvisor = 'Service Advisor',
}

// ─── Employee Status ─────────────────────────────────────────────────
export enum EmployeeStatus {
  Active = 'active',
  OnLeave = 'on-leave',
}

// ─── Customer ────────────────────────────────────────────────────────
export enum LoyaltyTier {
  Bronze = 'Bronze',
  Silver = 'Silver',
  Gold = 'Gold',
  Platinum = 'Platinum',
}

export enum CustomerStatus {
  Active = 'active',
  Inactive = 'inactive',
}

// ─── Vehicle ─────────────────────────────────────────────────────────
export enum VehicleStatus {
  Good = 'good',
  DueSoon = 'due-soon',
  Overdue = 'overdue',
}

// ─── Appointment ─────────────────────────────────────────────────────
export enum AppointmentStatus {
  Scheduled = 'scheduled',
  Confirmed = 'confirmed',
  InProgress = 'in-progress',
  Completed = 'completed',
}

export enum Priority {
  Normal = 'normal',
  High = 'high',
  Urgent = 'urgent',
}

// ─── Work Order / Service Pipeline ───────────────────────────────────
export enum WorkOrderStage {
  Pending = 'pending',
  InProgress = 'progress',
  QualityCheck = 'qc',
  Completed = 'completed',
}

// ─── Inventory ───────────────────────────────────────────────────────
export enum InventoryCategory {
  Oil = 'Oil',
  Filter = 'Filter',
  Parts = 'Parts',
  Tools = 'Tools',
  Fluids = 'Fluids',
}

export enum StockStatus {
  Ok = 'ok',
  Low = 'low',
  Critical = 'critical',
}

// ─── Invoice ─────────────────────────────────────────────────────────
export enum InvoiceStatus {
  Paid = 'paid',
  Pending = 'pending',
  Overdue = 'overdue',
}

export enum PaymentMethod {
  CreditCard = 'Credit Card',
  DebitCard = 'Debit Card',
  Cash = 'Cash',
  DigitalWallet = 'Digital Wallet',
}

// ─── Pricing ─────────────────────────────────────────────────────────
export enum ServiceCategory {
  Basic = 'Basic',
  Premium = 'Premium',
  Specialty = 'Specialty',
  EV = 'EV',
}

export enum DiscountType {
  Percentage = 'percentage',
  Fixed = 'fixed',
}

// ─── Reports ─────────────────────────────────────────────────────────
export enum ReportFormat {
  PDF = 'PDF',
  CSV = 'CSV',
  Excel = 'Excel',
}

export enum ReportCategory {
  Operations = 'Operations',
  Financial = 'Financial',
  Customer = 'Customer',
  Inventory = 'Inventory',
  HR = 'HR',
  Custom = 'Custom',
}

// ─── Settings ────────────────────────────────────────────────────────
export enum Theme {
  Dark = 'dark',
  Light = 'light',
  System = 'system',
}

// ─── Service Bays ────────────────────────────────────────────────────
export enum ServiceBay {
  Bay1 = 'Bay 1',
  Bay2 = 'Bay 2',
  Bay3 = 'Bay 3',
  Bay4 = 'Bay 4',
}

// ─── Analytics Period ────────────────────────────────────────────────
export enum AnalyticsPeriod {
  Last30 = 'last-30',
  Last90 = 'last-90',
  Last6Months = 'last-6-months',
  YTD = 'ytd',
}

export enum RevenuePeriod {
  ThisMonth = 'this-month',
  LastMonth = 'last-month',
  ThisQuarter = 'this-quarter',
  ThisYear = 'this-year',
}
