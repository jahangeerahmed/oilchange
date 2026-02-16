/**
 * Database seeder – populates MongoDB with realistic sample data
 * for all entities in the Oil Change Management System.
 *
 * Run with: npm run seed
 */
import mongoose from 'mongoose';
import { connectDatabase, disconnectDatabase } from '../config/database';
import { User } from '../entities/User';
import { Customer } from '../entities/Customer';
import { Vehicle } from '../entities/Vehicle';
import { Appointment } from '../entities/Appointment';
import { WorkOrder } from '../entities/WorkOrder';
import { Invoice } from '../entities/Invoice';
import { Employee } from '../entities/Employee';
import { InventoryItem } from '../entities/InventoryItem';
import { ServicePricing } from '../entities/ServicePricing';
import { Addon } from '../entities/Addon';
import { Discount } from '../entities/Discount';
import { BusinessInfo } from '../entities/Settings';
import { ReportType } from '../entities/Report';

// Enums
import {
  UserRole,
  CustomerStatus,
  LoyaltyTier,
  VehicleStatus,
  AppointmentStatus,
  Priority,
  WorkOrderStage,
  InvoiceStatus,
  PaymentMethod,
  EmployeeRole,
  EmployeeStatus,
  InventoryCategory,
  StockStatus,
  ServiceCategory,
  DiscountType,
  ReportCategory,
} from '../types/enums';

async function seed(): Promise<void> {
  await connectDatabase();
  console.log('[Seed] Clearing existing data...');

  // Drop all collections
  const collections = await mongoose.connection.db!.listCollections().toArray();
  for (const col of collections) {
    await mongoose.connection.db!.dropCollection(col.name);
  }

  console.log('[Seed] Seeding users...');
  await User.create([
    { username: 'admin', password: 'admin123', fullName: 'System Admin', role: UserRole.Administrator },
    { username: 'manager', password: 'manager123', fullName: 'Sarah Johnson', role: UserRole.Manager },
    { username: 'tech1', password: 'tech123', fullName: 'Mike Rodriguez', role: UserRole.Technician },
    { username: 'staff1', password: 'staff123', fullName: 'Emily Chen', role: UserRole.Staff },
    { username: 'receptionist', password: 'recept123', fullName: 'Lisa Park', role: UserRole.Receptionist },
  ]);

  console.log('[Seed] Seeding customers...');
  const customers = await Customer.create([
    { customerId: 'CUS-001', name: 'John Smith', email: 'john@email.com', phone: '(555) 234-5678', vehicles: 2, totalSpent: 1249.85, visits: 12, lastVisit: new Date('2026-02-10'), status: CustomerStatus.Active, joinDate: new Date('2023-03-15'), loyaltyTier: LoyaltyTier.Platinum, notes: 'Preferred customer, always on time' },
    { customerId: 'CUS-002', name: 'Sarah Williams', email: 'sarah.w@email.com', phone: '(555) 345-6789', vehicles: 1, totalSpent: 892.50, visits: 8, lastVisit: new Date('2026-02-08'), status: CustomerStatus.Active, joinDate: new Date('2023-06-20'), loyaltyTier: LoyaltyTier.Gold, notes: 'Prefers synthetic oil' },
    { customerId: 'CUS-003', name: 'Michael Brown', email: 'mbrown@email.com', phone: '(555) 456-7890', vehicles: 1, totalSpent: 456.75, visits: 5, lastVisit: new Date('2026-01-28'), status: CustomerStatus.Active, joinDate: new Date('2024-01-10'), loyaltyTier: LoyaltyTier.Silver },
    { customerId: 'CUS-004', name: 'Emily Davis', email: 'emily.d@email.com', phone: '(555) 567-8901', vehicles: 1, totalSpent: 289.99, visits: 3, lastVisit: new Date('2026-01-15'), status: CustomerStatus.Active, joinDate: new Date('2024-06-05'), loyaltyTier: LoyaltyTier.Bronze },
    { customerId: 'CUS-005', name: 'Robert Martinez', email: 'rmartinez@email.com', phone: '(555) 678-9012', vehicles: 3, totalSpent: 2156.40, visits: 18, lastVisit: new Date('2026-02-14'), status: CustomerStatus.Active, joinDate: new Date('2022-09-12'), loyaltyTier: LoyaltyTier.Platinum, notes: 'Fleet customer – 3 work vehicles' },
    { customerId: 'CUS-006', name: 'Jennifer Lee', email: 'jlee@email.com', phone: '(555) 789-0123', vehicles: 1, totalSpent: 159.98, visits: 2, lastVisit: new Date('2025-12-02'), status: CustomerStatus.Active, joinDate: new Date('2025-06-18'), loyaltyTier: LoyaltyTier.Bronze },
    { customerId: 'CUS-007', name: 'David Wilson', email: 'dwilson@email.com', phone: '(555) 890-1234', vehicles: 2, totalSpent: 734.50, visits: 7, lastVisit: new Date('2026-02-01'), status: CustomerStatus.Active, joinDate: new Date('2023-11-30'), loyaltyTier: LoyaltyTier.Gold },
    { customerId: 'CUS-008', name: 'Amanda Taylor', email: 'ataylor@email.com', phone: '(555) 901-2345', vehicles: 1, totalSpent: 89.99, visits: 1, lastVisit: new Date('2025-08-20'), status: CustomerStatus.Inactive, joinDate: new Date('2025-08-20'), loyaltyTier: LoyaltyTier.Bronze },
  ]);

  console.log('[Seed] Seeding vehicles...');
  const vehicles = await Vehicle.create([
    { vehicleId: 'VEH-001', make: 'Toyota', modelName: 'Camry', year: 2022, color: 'Silver', plate: 'ABC-1234', vin: '1HGBH41JXMN109186', mileage: 34250, owner: customers[0]._id, ownerName: 'John Smith', lastService: new Date('2026-02-10'), nextDue: new Date('2026-05-10'), oilType: '0W-20 Full Synthetic', services: 6, status: VehicleStatus.Good },
    { vehicleId: 'VEH-002', make: 'Honda', modelName: 'Civic', year: 2021, color: 'Blue', plate: 'DEF-5678', vin: '2HGFC2F59MH123456', mileage: 45800, owner: customers[0]._id, ownerName: 'John Smith', lastService: new Date('2026-01-15'), nextDue: new Date('2026-04-15'), oilType: '0W-20 Full Synthetic', services: 6, status: VehicleStatus.Good },
    { vehicleId: 'VEH-003', make: 'BMW', modelName: '330i', year: 2023, color: 'Black', plate: 'GHI-9012', vin: '3MW5R7J05N8C12345', mileage: 18500, owner: customers[1]._id, ownerName: 'Sarah Williams', lastService: new Date('2026-02-08'), nextDue: new Date('2026-05-08'), oilType: '5W-30 European Synthetic', services: 4, status: VehicleStatus.Good },
    { vehicleId: 'VEH-004', make: 'Ford', modelName: 'F-150', year: 2020, color: 'White', plate: 'JKL-3456', vin: '1FTEW1E57LFA12345', mileage: 67200, owner: customers[2]._id, ownerName: 'Michael Brown', lastService: new Date('2025-11-20'), nextDue: new Date('2026-02-20'), oilType: '5W-30 Conventional', services: 5, status: VehicleStatus.DueSoon },
    { vehicleId: 'VEH-005', make: 'Tesla', modelName: 'Model 3', year: 2024, color: 'Red', plate: 'MNO-7890', vin: '5YJ3E7EB8MF123456', mileage: 12100, owner: customers[3]._id, ownerName: 'Emily Davis', lastService: new Date('2026-01-15'), nextDue: new Date('2026-07-15'), oilType: 'EV Fluid', services: 2, status: VehicleStatus.Good },
    { vehicleId: 'VEH-006', make: 'Chevrolet', modelName: 'Silverado', year: 2019, color: 'Gray', plate: 'PQR-1234', vin: '1GCUYEED4LZ123456', mileage: 89500, owner: customers[4]._id, ownerName: 'Robert Martinez', lastService: new Date('2026-02-14'), nextDue: new Date('2026-05-14'), oilType: '5W-30 High Mileage', services: 8, status: VehicleStatus.Good },
    { vehicleId: 'VEH-007', make: 'Ram', modelName: '1500', year: 2021, color: 'Blue', plate: 'STU-5678', vin: '1C6SRFFT4MN123456', mileage: 52300, owner: customers[4]._id, ownerName: 'Robert Martinez', lastService: new Date('2026-01-28'), nextDue: new Date('2026-04-28'), oilType: '5W-20 Full Synthetic', services: 5, status: VehicleStatus.Good },
    { vehicleId: 'VEH-008', make: 'Ford', modelName: 'Transit', year: 2022, color: 'White', plate: 'VWX-9012', vin: '1FTBW2CM4NKA12345', mileage: 43800, owner: customers[4]._id, ownerName: 'Robert Martinez', lastService: new Date('2025-10-15'), nextDue: new Date('2026-01-15'), oilType: 'Diesel', services: 5, status: VehicleStatus.Overdue },
    { vehicleId: 'VEH-009', make: 'Hyundai', modelName: 'Tucson', year: 2023, color: 'Green', plate: 'YZA-3456', vin: '5NMS3DAJ8PH123456', mileage: 21700, owner: customers[5]._id, ownerName: 'Jennifer Lee', lastService: new Date('2025-12-02'), nextDue: new Date('2026-03-02'), oilType: '5W-30 Full Synthetic', services: 2, status: VehicleStatus.DueSoon },
    { vehicleId: 'VEH-010', make: 'Subaru', modelName: 'Outback', year: 2022, color: 'Forest Green', plate: 'BCD-7890', vin: '4S4BTANC3N3123456', mileage: 38900, owner: customers[6]._id, ownerName: 'David Wilson', lastService: new Date('2026-02-01'), nextDue: new Date('2026-05-01'), oilType: '0W-20 Full Synthetic', services: 4, status: VehicleStatus.Good },
  ]);

  console.log('[Seed] Seeding employees...');
  await Employee.create([
    { employeeId: 'EMP-001', name: 'Mike Rodriguez', role: EmployeeRole.SeniorTechnician, phone: '(555) 111-2222', email: 'mike.r@quicklube.com', hireDate: new Date('2021-01-15'), servicesThisMonth: 47, rating: 4.9, avgTime: '26 min', status: EmployeeStatus.Active, avatar: '👨‍🔧', specialty: 'Full Synthetic & High Mileage', certifications: ['ASE Certified', 'Toyota Specialist'], shift: 'Morning (7AM–3PM)' },
    { employeeId: 'EMP-002', name: 'Carlos Hernandez', role: EmployeeRole.LeadTechnician, phone: '(555) 222-3333', email: 'carlos.h@quicklube.com', hireDate: new Date('2020-06-20'), servicesThisMonth: 52, rating: 4.8, avgTime: '28 min', status: EmployeeStatus.Active, avatar: '👨‍🔧', specialty: 'European & Diesel vehicles', certifications: ['ASE Certified', 'BMW Specialist', 'Diesel Expert'], shift: 'Morning (7AM–3PM)' },
    { employeeId: 'EMP-003', name: 'James Thompson', role: EmployeeRole.Technician, phone: '(555) 333-4444', email: 'james.t@quicklube.com', hireDate: new Date('2022-03-10'), servicesThisMonth: 38, rating: 4.6, avgTime: '32 min', status: EmployeeStatus.Active, avatar: '👨‍🔧', specialty: 'Conventional & Standard Services', certifications: ['ASE Certified'], shift: 'Afternoon (11AM–7PM)' },
    { employeeId: 'EMP-004', name: 'Alex Kim', role: EmployeeRole.ApprenticeTechnician, phone: '(555) 444-5555', email: 'alex.k@quicklube.com', hireDate: new Date('2025-08-01'), servicesThisMonth: 22, rating: 4.3, avgTime: '38 min', status: EmployeeStatus.Active, avatar: '👨‍🔧', specialty: 'Basic Oil Changes', certifications: ['In Training'], shift: 'Afternoon (11AM–7PM)' },
    { employeeId: 'EMP-005', name: 'Sarah Johnson', role: EmployeeRole.StoreManager, phone: '(555) 555-6666', email: 'sarah.j@quicklube.com', hireDate: new Date('2019-04-15'), servicesThisMonth: 0, rating: 0, avgTime: 'N/A', status: EmployeeStatus.Active, avatar: '👩‍💼', specialty: 'Operations Management', certifications: ['ASE Certified', 'Business Management'], shift: 'Full Day (7AM–5PM)' },
    { employeeId: 'EMP-006', name: 'Lisa Park', role: EmployeeRole.ServiceAdvisor, phone: '(555) 666-7777', email: 'lisa.p@quicklube.com', hireDate: new Date('2023-02-01'), servicesThisMonth: 0, rating: 4.7, avgTime: 'N/A', status: EmployeeStatus.Active, avatar: '👩', specialty: 'Customer Relations', certifications: ['Customer Service Excellence'], shift: 'Full Day (7AM–5PM)' },
    { employeeId: 'EMP-007', name: 'Derek Foster', role: EmployeeRole.Technician, phone: '(555) 777-8888', email: 'derek.f@quicklube.com', hireDate: new Date('2023-09-15'), servicesThisMonth: 0, rating: 4.5, avgTime: '30 min', status: EmployeeStatus.OnLeave, avatar: '👨‍🔧', specialty: 'EV & Hybrid Vehicles', certifications: ['ASE Certified', 'EV Specialist'], shift: 'Morning (7AM–3PM)' },
  ]);

  console.log('[Seed] Seeding appointments...');
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);
  const dayAfter = new Date(today);
  dayAfter.setDate(today.getDate() + 2);

  await Appointment.create([
    { appointmentId: 'APT-001', customer: customers[0]._id, customerName: 'John Smith', phone: '(555) 234-5678', email: 'john@email.com', vehicle: vehicles[0]._id, vehicleDesc: '2022 Toyota Camry', vin: '1HGBH41JXMN109186', mileage: '34,250 mi', service: 'Full Synthetic Oil Change', date: today, time: '09:00 AM', duration: '30 min', status: AppointmentStatus.Confirmed, tech: 'Mike Rodriguez', bay: 'Bay 1', price: 79.99, notes: 'Regular customer', priority: Priority.Normal },
    { appointmentId: 'APT-002', customer: customers[1]._id, customerName: 'Sarah Williams', phone: '(555) 345-6789', email: 'sarah.w@email.com', vehicle: vehicles[2]._id, vehicleDesc: '2023 BMW 330i', vin: '3MW5R7J05N8C12345', mileage: '18,500 mi', service: 'European Synthetic Oil Change', date: today, time: '10:30 AM', duration: '45 min', status: AppointmentStatus.Scheduled, tech: 'Carlos Hernandez', bay: 'Bay 2', price: 119.99, notes: 'European vehicle – use approved oil', priority: Priority.Normal },
    { appointmentId: 'APT-003', customer: customers[2]._id, customerName: 'Michael Brown', phone: '(555) 456-7890', email: 'mbrown@email.com', vehicle: vehicles[3]._id, vehicleDesc: '2020 Ford F-150', vin: '1FTEW1E57LFA12345', mileage: '67,200 mi', service: 'Conventional Oil Change', date: today, time: '01:00 PM', duration: '25 min', status: AppointmentStatus.Scheduled, tech: 'James Thompson', bay: 'Bay 3', price: 49.99, notes: '', priority: Priority.Normal },
    { appointmentId: 'APT-004', customer: customers[4]._id, customerName: 'Robert Martinez', phone: '(555) 678-9012', email: 'rmartinez@email.com', vehicle: vehicles[7]._id, vehicleDesc: '2022 Ford Transit', vin: '1FTBW2CM4NKA12345', mileage: '43,800 mi', service: 'Diesel Oil Change', date: today, time: '02:30 PM', duration: '40 min', status: AppointmentStatus.Scheduled, tech: 'Carlos Hernandez', bay: 'Bay 4', price: 109.99, notes: 'Overdue – priority service', priority: Priority.High },
    { appointmentId: 'APT-005', customer: customers[3]._id, customerName: 'Emily Davis', phone: '(555) 567-8901', email: 'emily.d@email.com', vehicle: vehicles[4]._id, vehicleDesc: '2024 Tesla Model 3', vin: '5YJ3E7EB8MF123456', mileage: '12,100 mi', service: 'EV Fluid Service', date: tomorrow, time: '09:30 AM', duration: '40 min', status: AppointmentStatus.Scheduled, tech: 'Mike Rodriguez', bay: 'Bay 1', price: 149.99, notes: '', priority: Priority.Normal },
    { appointmentId: 'APT-006', customer: customers[5]._id, customerName: 'Jennifer Lee', phone: '(555) 789-0123', email: 'jlee@email.com', vehicle: vehicles[8]._id, vehicleDesc: '2023 Hyundai Tucson', vin: '5NMS3DAJ8PH123456', mileage: '21,700 mi', service: 'Full Synthetic Oil Change', date: tomorrow, time: '11:00 AM', duration: '30 min', status: AppointmentStatus.Scheduled, tech: 'James Thompson', bay: 'Bay 2', price: 79.99, notes: 'Due soon – follow up', priority: Priority.Normal },
    { appointmentId: 'APT-007', customer: customers[6]._id, customerName: 'David Wilson', phone: '(555) 890-1234', email: 'dwilson@email.com', vehicle: vehicles[9]._id, vehicleDesc: '2022 Subaru Outback', vin: '4S4BTANC3N3123456', mileage: '38,900 mi', service: 'Full Synthetic Oil Change', date: dayAfter, time: '10:00 AM', duration: '30 min', status: AppointmentStatus.Scheduled, tech: 'Mike Rodriguez', bay: 'Bay 1', price: 79.99, notes: '', priority: Priority.Normal },
  ]);

  console.log('[Seed] Seeding work orders...');
  const twoDaysAgo = new Date(today);
  twoDaysAgo.setDate(today.getDate() - 2);
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);

  await WorkOrder.create([
    { workOrderId: 'WO-2026-001', customer: customers[0]._id, customerName: 'John Smith', phone: '(555) 234-5678', email: 'john@email.com', vehicle: vehicles[0]._id, vehicleDesc: '2022 Toyota Camry', vin: '1HGBH41JXMN109186', mileage: '34,200 mi', service: 'Full Synthetic Oil Change', amount: 79.99, time: '09:30 AM', tech: 'Mike Rodriguez', bay: 'Bay 1', priority: Priority.Normal, notes: '', progress: 100, stage: WorkOrderStage.Completed, completedAt: twoDaysAgo },
    { workOrderId: 'WO-2026-002', customer: customers[1]._id, customerName: 'Sarah Williams', phone: '(555) 345-6789', email: 'sarah.w@email.com', vehicle: vehicles[2]._id, vehicleDesc: '2023 BMW 330i', vin: '3MW5R7J05N8C12345', mileage: '18,400 mi', service: 'European Synthetic Oil Change', amount: 119.99, time: '10:00 AM', tech: 'Carlos Hernandez', bay: 'Bay 2', priority: Priority.Normal, notes: 'Used BMW-approved oil', progress: 100, stage: WorkOrderStage.Completed, completedAt: yesterday },
    { workOrderId: 'WO-2026-003', customer: customers[6]._id, customerName: 'David Wilson', phone: '(555) 890-1234', email: 'dwilson@email.com', vehicle: vehicles[9]._id, vehicleDesc: '2022 Subaru Outback', vin: '4S4BTANC3N3123456', mileage: '38,800 mi', service: 'Full Synthetic Oil Change', amount: 79.99, time: '11:30 AM', tech: 'James Thompson', bay: 'Bay 3', priority: Priority.Normal, notes: '', progress: 100, stage: WorkOrderStage.Completed, completedAt: yesterday },
    { workOrderId: 'WO-2026-004', customer: customers[4]._id, customerName: 'Robert Martinez', phone: '(555) 678-9012', email: 'rmartinez@email.com', vehicle: vehicles[5]._id, vehicleDesc: '2019 Chevrolet Silverado', vin: '1GCUYEED4LZ123456', mileage: '89,400 mi', service: 'High Mileage Oil Change', amount: 89.99, time: '12:30 PM', tech: 'Mike Rodriguez', bay: 'Bay 1', priority: Priority.Normal, notes: '', progress: 75, stage: WorkOrderStage.InProgress },
    { workOrderId: 'WO-2026-005', customer: customers[2]._id, customerName: 'Michael Brown', phone: '(555) 456-7890', email: 'mbrown@email.com', vehicle: vehicles[3]._id, vehicleDesc: '2020 Ford F-150', vin: '1FTEW1E57LFA12345', mileage: '67,100 mi', service: 'Conventional Oil Change', amount: 49.99, time: '01:00 PM', tech: 'Alex Kim', bay: 'Bay 4', priority: Priority.Normal, notes: '', progress: 0, stage: WorkOrderStage.Pending },
    { workOrderId: 'WO-2026-006', customer: customers[5]._id, customerName: 'Jennifer Lee', phone: '(555) 789-0123', email: 'jlee@email.com', vehicle: vehicles[8]._id, vehicleDesc: '2023 Hyundai Tucson', vin: '5NMS3DAJ8PH123456', mileage: '21,600 mi', service: 'Full Synthetic Oil Change', amount: 79.99, time: '02:00 PM', tech: 'Carlos Hernandez', bay: 'Bay 2', priority: Priority.Normal, notes: '', progress: 100, stage: WorkOrderStage.QualityCheck },
  ]);

  console.log('[Seed] Seeding invoices...');
  await Invoice.create([
    { invoiceId: 'INV-2026-001', customer: customers[0]._id, customerName: 'John Smith', vehicle: vehicles[0]._id, vehicleDesc: '2022 Toyota Camry', service: 'Full Synthetic Oil Change', items: [{ desc: 'Mobil 1 0W-20 (5qt)', price: 47.45 }, { desc: 'OEM Oil Filter', price: 12.55 }, { desc: 'Labor', price: 19.99 }], subtotal: 79.99, tax: 6.40, total: 86.39, status: InvoiceStatus.Paid, date: twoDaysAgo, payMethod: PaymentMethod.CreditCard },
    { invoiceId: 'INV-2026-002', customer: customers[1]._id, customerName: 'Sarah Williams', vehicle: vehicles[2]._id, vehicleDesc: '2023 BMW 330i', service: 'European Synthetic Oil Change', items: [{ desc: 'BMW LL-04 5W-30 (6qt)', price: 72.50 }, { desc: 'BMW OEM Oil Filter', price: 18.99 }, { desc: 'Labor', price: 28.50 }], subtotal: 119.99, tax: 9.60, total: 129.59, status: InvoiceStatus.Paid, date: yesterday, payMethod: PaymentMethod.DebitCard },
    { invoiceId: 'INV-2026-003', customer: customers[6]._id, customerName: 'David Wilson', vehicle: vehicles[9]._id, vehicleDesc: '2022 Subaru Outback', service: 'Full Synthetic Oil Change', items: [{ desc: 'Pennzoil Platinum 0W-20 (5qt)', price: 44.99 }, { desc: 'Subaru OEM Filter', price: 14.00 }, { desc: 'Labor', price: 21.00 }], subtotal: 79.99, tax: 6.40, total: 86.39, status: InvoiceStatus.Paid, date: yesterday, payMethod: PaymentMethod.Cash },
    { invoiceId: 'INV-2026-004', customer: customers[4]._id, customerName: 'Robert Martinez', vehicle: vehicles[6]._id, vehicleDesc: '2021 Ram 1500', service: 'Full Synthetic Oil Change', items: [{ desc: 'Valvoline Full Synthetic 5W-20 (6qt)', price: 48.99 }, { desc: 'Mopar Oil Filter', price: 11.00 }, { desc: 'Labor', price: 20.00 }], subtotal: 79.99, tax: 6.40, total: 86.39, status: InvoiceStatus.Pending, date: today, payMethod: '—' },
    { invoiceId: 'INV-2026-005', customer: customers[3]._id, customerName: 'Emily Davis', vehicle: vehicles[4]._id, vehicleDesc: '2024 Tesla Model 3', service: 'EV Fluid Service', items: [{ desc: 'Tesla Brake Fluid (1L)', price: 38.99 }, { desc: 'Coolant Flush Kit', price: 62.00 }, { desc: 'Multi-Point Inspection', price: 29.00 }, { desc: 'Labor', price: 20.00 }], subtotal: 149.99, tax: 12.00, total: 161.99, status: InvoiceStatus.Overdue, date: new Date('2026-01-15'), payMethod: '—' },
  ]);

  console.log('[Seed] Seeding inventory...');
  await InventoryItem.create([
    { itemId: 'INV-001', name: 'Mobil 1 5W-30 Full Synthetic', category: InventoryCategory.Oil, unit: 'Quarts', stock: 145, minStock: 50, maxStock: 300, price: 8.99, supplier: 'Mobil Distributor', lastRestock: new Date('2026-02-01'), status: StockStatus.Ok },
    { itemId: 'INV-002', name: 'Mobil 1 0W-20 Full Synthetic', category: InventoryCategory.Oil, unit: 'Quarts', stock: 120, minStock: 50, maxStock: 300, price: 9.49, supplier: 'Mobil Distributor', lastRestock: new Date('2026-02-01'), status: StockStatus.Ok },
    { itemId: 'INV-003', name: 'Pennzoil Conventional 5W-30', category: InventoryCategory.Oil, unit: 'Quarts', stock: 80, minStock: 40, maxStock: 200, price: 5.99, supplier: 'Shell Supply Co', lastRestock: new Date('2026-01-20'), status: StockStatus.Ok },
    { itemId: 'INV-004', name: 'Valvoline High Mileage 5W-30', category: InventoryCategory.Oil, unit: 'Quarts', stock: 35, minStock: 30, maxStock: 150, price: 7.49, supplier: 'Valvoline Direct', lastRestock: new Date('2026-01-15'), status: StockStatus.Low },
    { itemId: 'INV-005', name: 'Universal Oil Filter (Standard)', category: InventoryCategory.Filter, unit: 'Units', stock: 68, minStock: 25, maxStock: 150, price: 7.99, supplier: 'FilterPro Inc', lastRestock: new Date('2026-02-05'), status: StockStatus.Ok },
    { itemId: 'INV-006', name: 'Premium Synthetic Oil Filter', category: InventoryCategory.Filter, unit: 'Units', stock: 42, minStock: 20, maxStock: 100, price: 12.99, supplier: 'FilterPro Inc', lastRestock: new Date('2026-01-28'), status: StockStatus.Ok },
    { itemId: 'INV-007', name: 'European Vehicle Oil Filter', category: InventoryCategory.Filter, unit: 'Units', stock: 8, minStock: 15, maxStock: 60, price: 18.99, supplier: 'Euro Parts Supply', lastRestock: new Date('2026-01-10'), status: StockStatus.Critical },
    { itemId: 'INV-008', name: 'Drain Plug Gasket Set', category: InventoryCategory.Parts, unit: 'Sets', stock: 92, minStock: 30, maxStock: 200, price: 2.49, supplier: 'AutoParts Direct', lastRestock: new Date('2026-02-10'), status: StockStatus.Ok },
    { itemId: 'INV-009', name: 'Windshield Washer Fluid', category: InventoryCategory.Fluids, unit: 'Gallons', stock: 24, minStock: 20, maxStock: 80, price: 3.99, supplier: 'ChemSupply Co', lastRestock: new Date('2026-01-25'), status: StockStatus.Low },
    { itemId: 'INV-010', name: 'Brake Fluid DOT 4', category: InventoryCategory.Fluids, unit: 'Bottles', stock: 18, minStock: 10, maxStock: 50, price: 12.99, supplier: 'ChemSupply Co', lastRestock: new Date('2026-02-01'), status: StockStatus.Ok },
    { itemId: 'INV-011', name: 'Oil Filter Wrench Set', category: InventoryCategory.Tools, unit: 'Sets', stock: 6, minStock: 3, maxStock: 10, price: 24.99, supplier: 'ToolMax Pro', lastRestock: new Date('2025-09-15'), status: StockStatus.Ok },
    { itemId: 'INV-012', name: 'Diesel Engine Oil 15W-40', category: InventoryCategory.Oil, unit: 'Quarts', stock: 28, minStock: 20, maxStock: 100, price: 11.49, supplier: 'Shell Supply Co', lastRestock: new Date('2026-01-08'), status: StockStatus.Low },
  ]);

  console.log('[Seed] Seeding service pricing...');
  await ServicePricing.create([
    { servicePricingId: 'SVC-001', name: 'Conventional Oil Change', category: ServiceCategory.Basic, price: 49.99, duration: '25 min', includes: ['Up to 5 quarts conventional oil', 'Standard oil filter', 'Multi-point inspection', 'Tire pressure check'], popular: false },
    { servicePricingId: 'SVC-002', name: 'Full Synthetic Oil Change', category: ServiceCategory.Premium, price: 79.99, duration: '30 min', includes: ['Up to 5 quarts full synthetic oil', 'Premium oil filter', 'Multi-point inspection', 'Tire pressure check', 'Fluid top-off'], popular: true },
    { servicePricingId: 'SVC-003', name: 'High Mileage Oil Change', category: ServiceCategory.Premium, price: 89.99, duration: '35 min', includes: ['Up to 5 quarts high mileage synthetic blend', 'Premium oil filter', 'Engine treatment additive', 'Multi-point inspection', 'Fluid top-off'], popular: false },
    { servicePricingId: 'SVC-004', name: 'European Synthetic Oil Change', category: ServiceCategory.Specialty, price: 119.99, duration: '45 min', includes: ['Up to 6 quarts European-spec synthetic', 'OEM-grade oil filter', 'Vehicle-specific service', 'Full inspection', 'All fluids checked'], popular: false },
    { servicePricingId: 'SVC-005', name: 'Diesel Oil Change', category: ServiceCategory.Specialty, price: 109.99, duration: '40 min', includes: ['Up to 10 quarts diesel-rated oil', 'Heavy-duty oil filter', 'Fuel filter inspection', 'Multi-point inspection', 'DEF level check'], popular: false },
    { servicePricingId: 'SVC-006', name: 'EV Fluid Service', category: ServiceCategory.EV, price: 149.99, duration: '40 min', includes: ['Brake fluid replacement', 'Coolant system check', 'Battery coolant inspection', 'Multi-point EV inspection', 'Tire rotation'], popular: false },
  ]);

  console.log('[Seed] Seeding add-ons...');
  await Addon.create([
    { name: 'Tire Rotation', price: 15.00, icon: '🔄' },
    { name: 'Air Filter Replacement', price: 25.00, icon: '🌬️' },
    { name: 'Cabin Air Filter', price: 30.00, icon: '🏠' },
    { name: 'Wiper Blade Replacement', price: 20.00, icon: '🚗' },
    { name: 'Battery Test', price: 0, icon: '🔋' },
    { name: 'Fluid Top-Off', price: 0, icon: '💧' },
    { name: 'Light Bulb Replacement', price: 10.00, icon: '💡' },
  ]);

  console.log('[Seed] Seeding discounts...');
  await Discount.create([
    { name: 'First Visit Discount', code: 'FIRST10', discount: '10% Off', type: DiscountType.Percentage, active: true },
    { name: 'Military Discount', code: 'MILITARY15', discount: '15% Off', type: DiscountType.Percentage, active: true },
    { name: 'Senior Monday', code: 'SENIOR10', discount: '$10 Off', type: DiscountType.Fixed, active: true },
    { name: 'Refer a Friend', code: 'REFER20', discount: '$20 Off', type: DiscountType.Fixed, active: true },
    { name: 'Summer Special', code: 'SUMMER25', discount: '25% Off', type: DiscountType.Percentage, active: false },
  ]);

  console.log('[Seed] Seeding business info...');
  await BusinessInfo.create({
    name: 'QuickLube Pro Auto Care',
    address: '1234 Main Street',
    city: 'Springfield',
    state: 'IL',
    zip: '62704',
    phone: '(555) 100-2000',
    email: 'info@quicklubepro.com',
    website: 'www.quicklubepro.com',
    taxId: '12-3456789',
    hours: 'Mon-Fri 7AM-6PM, Sat 8AM-4PM',
  });

  console.log('[Seed] Seeding report types...');
  await ReportType.create([
    { reportTypeId: 'daily-summary', name: 'Daily Summary', icon: '📋', description: 'End-of-day summary including services completed, revenue, and inventory usage', category: ReportCategory.Operations, format: 'PDF' },
    { reportTypeId: 'revenue-report', name: 'Revenue Report', icon: '💰', description: 'Detailed breakdown of revenue by service type, payment method, and time period', category: ReportCategory.Financial, format: 'PDF / CSV' },
    { reportTypeId: 'inventory-status', name: 'Inventory Status', icon: '📦', description: 'Current stock levels, reorder alerts, and consumption trends', category: ReportCategory.Inventory, format: 'CSV' },
    { reportTypeId: 'customer-activity', name: 'Customer Activity', icon: '👥', description: 'Customer visit frequency, spending patterns, and loyalty tier analysis', category: ReportCategory.Customer, format: 'PDF' },
    { reportTypeId: 'employee-performance', name: 'Employee Performance', icon: '⭐', description: 'Technician productivity, service times, and customer ratings', category: ReportCategory.HR, format: 'PDF' },
    { reportTypeId: 'service-analysis', name: 'Service Analysis', icon: '🔧', description: 'Popular services, average times, and revenue per service type', category: ReportCategory.Operations, format: 'PDF / CSV' },
    { reportTypeId: 'monthly-financial', name: 'Monthly P&L', icon: '📊', description: 'Monthly profit and loss statement with expense breakdown', category: ReportCategory.Financial, format: 'PDF' },
    { reportTypeId: 'vehicle-history', name: 'Vehicle History', icon: '🚗', description: 'Complete service history for individual vehicles or fleet', category: ReportCategory.Customer, format: 'Any' },
  ]);

  // Reset the ID counters to continue from where seed data stops
  const Counter = mongoose.model('Counter');
  await Counter.create([
    { _id: 'CUS', seq: 8 },
    { _id: 'VEH', seq: 10 },
    { _id: 'APT', seq: 7 },
    { _id: `WO-${today.getFullYear()}`, seq: 6 },
    { _id: `INV-${today.getFullYear()}`, seq: 5 },
    { _id: 'EMP', seq: 7 },
    { _id: 'INV', seq: 12 },
    { _id: 'SVC', seq: 6 },
  ]);

  console.log('[Seed] ✅ Database seeded successfully!');
  console.log('[Seed] Default admin credentials: admin / admin123');
  await disconnectDatabase();
}

seed().catch((err) => {
  console.error('[Seed] ❌ Seeding failed:', err);
  process.exit(1);
});
