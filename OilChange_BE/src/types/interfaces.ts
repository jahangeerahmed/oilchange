/**
 * Shared interfaces and DTOs (Data Transfer Objects) for the Oil Change system.
 * Separates API contracts from persistence models.
 */
import { Request } from 'express';
import {
  UserRole,
  LoyaltyTier,
  CustomerStatus,
  VehicleStatus,
  AppointmentStatus,
  Priority,
  WorkOrderStage,
  InventoryCategory,
  StockStatus,
  InvoiceStatus,
  PaymentMethod,
  ServiceCategory,
  DiscountType,
  ReportFormat,
  ReportCategory,
  EmployeeRole,
  EmployeeStatus,
  Theme,
} from './enums';

// ─── Generic ─────────────────────────────────────────────────────────

/** Standard paginated query params supported by all list endpoints */
export interface PaginationQuery {
  page?: number;
  limit?: number;
  search?: string;
}

/** Standard paginated response wrapper */
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

/** Express request enriched with authenticated user info */
export interface AuthenticatedRequest extends Request {
  user?: JwtPayload;
}

/** Payload stored inside JWT tokens */
export interface JwtPayload {
  id: string;
  username: string;
  fullName: string;
  role: UserRole;
}

// ─── Auth DTOs ───────────────────────────────────────────────────────

export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  fullName: string;
  username: string;
  password: string;
  role: UserRole;
}

export interface AuthResponse {
  success: boolean;
  token?: string;
  user?: JwtPayload;
  message?: string;
}

// ─── Dashboard DTOs ──────────────────────────────────────────────────

export interface DashboardData {
  todayAppointments: number;
  completedToday: number;
  pendingServices: number;
  totalRevenue: number;
  monthlyRevenue: number;
  totalCustomers: number;
  avgServiceTime: string;
  customerSatisfaction: number;
  recentServices: RecentServiceDTO[];
  upcomingAppointments: UpcomingAppointmentDTO[];
  inventoryAlerts: InventoryAlertDTO[];
  weeklyData: number[];
  monthlyRevenueData: number[];
}

export interface RecentServiceDTO {
  id: string;
  customer: string;
  vehicle: string;
  service: string;
  status: string;
  amount: number;
  time: string;
}

export interface UpcomingAppointmentDTO {
  customer: string;
  vehicle: string;
  time: string;
  service: string;
}

export interface InventoryAlertDTO {
  item: string;
  stock: number;
  threshold: number;
  status: StockStatus;
}

// ─── Customer DTOs ───────────────────────────────────────────────────

export interface CreateCustomerDTO {
  name: string;
  email: string;
  phone: string;
  loyaltyTier: LoyaltyTier;
  notes?: string;
}

export interface UpdateCustomerDTO extends Partial<CreateCustomerDTO> {
  status?: CustomerStatus;
}

export interface CustomerStatsDTO {
  totalCustomers: number;
  activeCustomers: number;
  loyaltyMembers: number;
  avgSpendPerVisit: number;
}

export interface CustomerFilterQuery extends PaginationQuery {
  loyaltyTier?: LoyaltyTier | 'all';
}

// ─── Vehicle DTOs ────────────────────────────────────────────────────

export interface CreateVehicleDTO {
  year: number;
  make: string;
  model: string;
  plate: string;
  color: string;
  owner: string;
  mileage: number;
  vin: string;
}

export interface UpdateVehicleDTO extends Partial<CreateVehicleDTO> {
  lastService?: string;
  nextDue?: string;
  oilType?: string;
  status?: VehicleStatus;
}

export interface VehicleStatsDTO {
  registeredVehicles: number;
  serviceUpToDate: number;
  dueForService: number;
  overdue: number;
}

export interface VehicleFilterQuery extends PaginationQuery {
  status?: VehicleStatus | 'all';
}

// ─── Appointment DTOs ────────────────────────────────────────────────

export interface CreateAppointmentDTO {
  customer: string;
  phone: string;
  vehicle: string;
  serviceType: string;
  date: string;
  time: string;
  tech: string;
  priority: Priority;
  notes?: string;
}

export interface UpdateAppointmentDTO extends Partial<CreateAppointmentDTO> {
  status?: AppointmentStatus;
  email?: string;
  vin?: string;
  mileage?: string;
  duration?: string;
  bay?: string;
  price?: string;
}

export interface AppointmentStatsDTO {
  scheduled: number;
  confirmed: number;
  inProgress: number;
  completed: number;
  total: number;
}

export interface AppointmentFilterQuery extends PaginationQuery {
  status?: AppointmentStatus | 'all';
  date?: string;
}

// ─── Work Order DTOs ─────────────────────────────────────────────────

export interface CreateWorkOrderDTO {
  customer: string;
  phone: string;
  vehicle: string;
  mileage: string;
  serviceType: string;
  tech: string;
  bay: string;
  priority: Priority;
  notes?: string;
}

export interface UpdateWorkOrderDTO extends Partial<CreateWorkOrderDTO> {
  stage?: WorkOrderStage;
  progress?: number;
  email?: string;
  vin?: string;
  amount?: number;
}

export interface WorkOrderStatsDTO {
  pending: number;
  inProgress: number;
  qualityCheck: number;
  completed: number;
  todaysRevenue: number;
}

export interface WorkOrderFilterQuery extends PaginationQuery {
  stage?: WorkOrderStage | 'all';
}

// ─── Inventory DTOs ──────────────────────────────────────────────────

export interface CreateInventoryItemDTO {
  name: string;
  category: InventoryCategory;
  unit: string;
  stock: number;
  minStock: number;
  price: number;
  supplier: string;
}

export interface UpdateInventoryItemDTO extends Partial<CreateInventoryItemDTO> {
  maxStock?: number;
}

export interface InventoryStatsDTO {
  totalProducts: number;
  inStock: number;
  lowStock: number;
  critical: number;
}

export interface InventoryFilterQuery extends PaginationQuery {
  category?: InventoryCategory | 'all';
}

// ─── Invoice DTOs ────────────────────────────────────────────────────

export interface InvoiceLineItemDTO {
  desc: string;
  price: number;
}

export interface CreateInvoiceDTO {
  customer: string;
  vehicle: string;
  service: string;
  items?: InvoiceLineItemDTO[];
  notes?: string;
}

export interface UpdateInvoiceDTO extends Partial<CreateInvoiceDTO> {
  status?: InvoiceStatus;
  payMethod?: PaymentMethod;
}

export interface InvoiceStatsDTO {
  totalInvoices: number;
  collected: number;
  pending: number;
  overdue: number;
}

export interface InvoiceFilterQuery extends PaginationQuery {
  status?: InvoiceStatus | 'all';
}

// ─── Employee DTOs ───────────────────────────────────────────────────

export interface CreateEmployeeDTO {
  name: string;
  role: EmployeeRole;
  phone: string;
  email: string;
  specialty: string;
  shift: string;
}

export interface UpdateEmployeeDTO extends Partial<CreateEmployeeDTO> {
  status?: EmployeeStatus;
  avatar?: string;
  certifications?: string[];
}

export interface EmployeeStatsDTO {
  totalStaff: number;
  activeTechnicians: number;
  avgRating: number;
  servicesThisMonth: number;
}

// ─── Pricing DTOs ────────────────────────────────────────────────────

export interface CreateServicePricingDTO {
  name: string;
  category: ServiceCategory;
  price: number;
  duration: string;
  includes: string[];
  popular?: boolean;
}

export interface UpdateServicePricingDTO extends Partial<CreateServicePricingDTO> {}

export interface CreateAddonDTO {
  name: string;
  price: number;
  icon?: string;
}

export interface UpdateAddonDTO extends Partial<CreateAddonDTO> {}

export interface CreateDiscountDTO {
  name: string;
  code: string;
  discount: string;
  type: DiscountType;
  active?: boolean;
}

export interface UpdateDiscountDTO extends Partial<CreateDiscountDTO> {}

// ─── Revenue DTOs ────────────────────────────────────────────────────

export interface RevenueStatsDTO {
  monthlyRevenue: number;
  dailyAverage: number;
  totalTransactions: number;
  avgTransaction: number;
}

export interface MonthlyTrendDTO {
  month: string;
  revenue: number;
}

export interface ServiceRevenueDTO {
  name: string;
  revenue: number;
  pct: number;
}

export interface PaymentMethodDTO {
  name: string;
  pct: number;
  amount: number;
}

export interface TopServiceDTO {
  name: string;
  count: number;
  revenue: string;
}

// ─── Report DTOs ─────────────────────────────────────────────────────

export interface GenerateReportDTO {
  reportTypeId: string;
  startDate: string;
  endDate: string;
  format: ReportFormat;
  emailTo?: string;
}

export interface ReportTypeDTO {
  id: string;
  name: string;
  icon: string;
  description: string;
  category: ReportCategory;
  lastGenerated: string;
  format: string;
}

export interface RecentReportDTO {
  name: string;
  type: string;
  date: string;
  size: string;
  format: ReportFormat;
  status: string;
}

export interface ScheduledReportDTO {
  report: string;
  frequency: string;
  time: string;
  recipients: string;
  active: boolean;
}

export interface CreateScheduledReportDTO {
  report: string;
  frequency: string;
  time: string;
  recipients: string;
}

// ─── Analytics DTOs ──────────────────────────────────────────────────

export interface KpiDTO {
  label: string;
  value: string;
  trend: string;
  icon: string;
  color: string;
}

export interface MonthlyDataPointDTO {
  month: string;
  services: number;
  revenue: number;
  customers: number;
}

export interface PeakHourRowDTO {
  hour: string;
  mon: number;
  tue: number;
  wed: number;
  thu: number;
  fri: number;
  sat: number;
}

export interface ServicePopularityDTO {
  name: string;
  pct: number;
  count: number;
  color: string;
}

export interface CustomerSegmentDTO {
  segment: string;
  pct: number;
  count: number;
  desc: string;
  color: string;
}

// ─── Settings DTOs ───────────────────────────────────────────────────

export interface BusinessInfoDTO {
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

export interface AppearanceSettingsDTO {
  theme: Theme;
  accentColor: string;
  sidebarPosition: 'left' | 'right';
  compactMode: boolean;
  animations: boolean;
}

export interface NotificationPreferencesDTO {
  newAppointmentBooked: boolean;
  serviceCompleted: boolean;
  lowInventoryAlert: boolean;
  invoicePaymentReceived: boolean;
  employeeClocksInOut: boolean;
  customerFeedback: boolean;
  dailySummary: boolean;
  systemUpdates: boolean;
}

export interface SupportTicketDTO {
  subject: string;
  message: string;
}
