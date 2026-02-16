/**
 * Central route registry – wires up all module routes with their dependencies.
 *
 * Dependency Injection Pattern:
 *   Repositories → Services → Controllers → Routes
 *
 * Each module is instantiated here following the Composition Root principle,
 * keeping all dependency wiring in one place.
 */
import { Router } from 'express';

// Repositories
import { UserRepository } from '../repositories/UserRepository';
import { CustomerRepository } from '../repositories/CustomerRepository';
import { VehicleRepository } from '../repositories/VehicleRepository';
import { AppointmentRepository } from '../repositories/AppointmentRepository';
import { WorkOrderRepository } from '../repositories/WorkOrderRepository';
import { InvoiceRepository } from '../repositories/InvoiceRepository';
import { EmployeeRepository } from '../repositories/EmployeeRepository';
import { InventoryRepository } from '../repositories/InventoryRepository';
import { ServicePricingRepository, AddonRepository, DiscountRepository } from '../repositories/PricingRepository';
import {
  BusinessInfoRepository,
  AppearanceSettingsRepository,
  NotificationPreferencesRepository,
  ReportTypeRepository,
  GeneratedReportRepository,
  ScheduledReportRepository,
  SupportTicketRepository,
} from '../repositories/SettingsRepository';

// Services
import { AuthService } from '../services/AuthService';
import { DashboardService } from '../services/DashboardService';
import { CustomerService } from '../services/CustomerService';
import { VehicleService } from '../services/VehicleService';
import { AppointmentService } from '../services/AppointmentService';
import { WorkOrderService } from '../services/WorkOrderService';
import { InvoiceService } from '../services/InvoiceService';
import { EmployeeService } from '../services/EmployeeService';
import { InventoryService } from '../services/InventoryService';
import { PricingService } from '../services/PricingService';
import { RevenueService } from '../services/RevenueService';
import { ReportService } from '../services/ReportService';
import { AnalyticsService } from '../services/AnalyticsService';
import { SettingsService } from '../services/SettingsService';

// Controllers
import { AuthController } from '../controllers/AuthController';
import { DashboardController } from '../controllers/DashboardController';
import { CustomerController } from '../controllers/CustomerController';
import { VehicleController } from '../controllers/VehicleController';
import { AppointmentController } from '../controllers/AppointmentController';
import { WorkOrderController } from '../controllers/WorkOrderController';
import { InvoiceController } from '../controllers/InvoiceController';
import { EmployeeController } from '../controllers/EmployeeController';
import { InventoryController } from '../controllers/InventoryController';
import { PricingController } from '../controllers/PricingController';
import { RevenueController } from '../controllers/RevenueController';
import { ReportController } from '../controllers/ReportController';
import { AnalyticsController } from '../controllers/AnalyticsController';
import { SettingsController } from '../controllers/SettingsController';

// Route factories
import { createAuthRoutes } from './authRoutes';
import { createDashboardRoutes } from './dashboardRoutes';
import { createCustomerRoutes } from './customerRoutes';
import { createVehicleRoutes } from './vehicleRoutes';
import { createAppointmentRoutes } from './appointmentRoutes';
import { createWorkOrderRoutes } from './workOrderRoutes';
import { createInvoiceRoutes } from './invoiceRoutes';
import { createEmployeeRoutes } from './employeeRoutes';
import { createInventoryRoutes } from './inventoryRoutes';
import { createPricingRoutes } from './pricingRoutes';
import { createRevenueRoutes } from './revenueRoutes';
import { createReportRoutes } from './reportRoutes';
import { createAnalyticsRoutes } from './analyticsRoutes';
import { createSettingsRoutes, createSupportRoutes } from './settingsRoutes';

/**
 * Instantiates all dependencies and returns a fully configured API router.
 */
export function createApiRouter(): Router {
  const api = Router();

  // ── Instantiate Repositories ──────────────────────────────────
  const userRepo = new UserRepository();
  const customerRepo = new CustomerRepository();
  const vehicleRepo = new VehicleRepository();
  const appointmentRepo = new AppointmentRepository();
  const workOrderRepo = new WorkOrderRepository();
  const invoiceRepo = new InvoiceRepository();
  const employeeRepo = new EmployeeRepository();
  const inventoryRepo = new InventoryRepository();
  const servicePricingRepo = new ServicePricingRepository();
  const addonRepo = new AddonRepository();
  const discountRepo = new DiscountRepository();
  const businessInfoRepo = new BusinessInfoRepository();
  const appearanceRepo = new AppearanceSettingsRepository();
  const notificationRepo = new NotificationPreferencesRepository();
  const reportTypeRepo = new ReportTypeRepository();
  const generatedReportRepo = new GeneratedReportRepository();
  const scheduledReportRepo = new ScheduledReportRepository();
  const supportTicketRepo = new SupportTicketRepository();

  // ── Instantiate Services ──────────────────────────────────────
  const authService = new AuthService(userRepo);
  const customerService = new CustomerService(customerRepo);
  const vehicleService = new VehicleService(vehicleRepo, customerRepo);
  const appointmentService = new AppointmentService(appointmentRepo);
  const workOrderService = new WorkOrderService(workOrderRepo);
  const invoiceService = new InvoiceService(invoiceRepo);
  const employeeService = new EmployeeService(employeeRepo);
  const inventoryService = new InventoryService(inventoryRepo);
  const pricingService = new PricingService(servicePricingRepo, addonRepo, discountRepo);
  const revenueService = new RevenueService(invoiceRepo);
  const reportService = new ReportService(reportTypeRepo, generatedReportRepo, scheduledReportRepo);
  const analyticsService = new AnalyticsService(invoiceRepo, appointmentRepo, customerRepo, workOrderRepo);
  const settingsService = new SettingsService(businessInfoRepo, appearanceRepo, notificationRepo, userRepo, supportTicketRepo);
  const dashboardService = new DashboardService(appointmentRepo, workOrderRepo, customerRepo, inventoryRepo, invoiceRepo);

  // ── Instantiate Controllers ───────────────────────────────────
  const authController = new AuthController(authService);
  const dashboardController = new DashboardController(dashboardService);
  const customerController = new CustomerController(customerService);
  const vehicleController = new VehicleController(vehicleService);
  const appointmentController = new AppointmentController(appointmentService);
  const workOrderController = new WorkOrderController(workOrderService);
  const invoiceController = new InvoiceController(invoiceService);
  const employeeController = new EmployeeController(employeeService);
  const inventoryController = new InventoryController(inventoryService);
  const pricingController = new PricingController(pricingService);
  const revenueController = new RevenueController(revenueService);
  const reportController = new ReportController(reportService);
  const analyticsController = new AnalyticsController(analyticsService);
  const settingsController = new SettingsController(settingsService);

  // ── Mount Routes ──────────────────────────────────────────────
  api.use('/auth', createAuthRoutes(authController));
  api.use('/dashboard', createDashboardRoutes(dashboardController));
  api.use('/customers', createCustomerRoutes(customerController));
  api.use('/vehicles', createVehicleRoutes(vehicleController));
  api.use('/appointments', createAppointmentRoutes(appointmentController));
  api.use('/work-orders', createWorkOrderRoutes(workOrderController));
  api.use('/invoices', createInvoiceRoutes(invoiceController));
  api.use('/employees', createEmployeeRoutes(employeeController));
  api.use('/inventory', createInventoryRoutes(inventoryController));
  api.use('/pricing', createPricingRoutes(pricingController));
  api.use('/revenue', createRevenueRoutes(revenueController));
  api.use('/reports', createReportRoutes(reportController));
  api.use('/analytics', createAnalyticsRoutes(analyticsController));
  api.use('/settings', createSettingsRoutes(settingsController));
  api.use('/support', createSupportRoutes(settingsController));

  return api;
}
