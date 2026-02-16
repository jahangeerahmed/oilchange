/**
 * CustomerService – business logic for customer management.
 * Handles CRUD operations and aggregate statistics.
 */
import { CustomerRepository } from '../repositories/CustomerRepository';
import { ICustomer } from '../entities/Customer';
import { AppError } from '../middleware/AppError';
import { generateId } from '../utils/idGenerator';
import {
  CreateCustomerDTO,
  UpdateCustomerDTO,
  CustomerStatsDTO,
  CustomerFilterQuery,
} from '../types';
import { PaginatedResult } from '../repositories/BaseRepository';

export class CustomerService {
  constructor(private readonly customerRepo: CustomerRepository) {}

  /** Creates a new customer with an auto-generated ID */
  async create(data: CreateCustomerDTO): Promise<ICustomer> {
    const customerId = await generateId('CUS');
    return this.customerRepo.create({ ...data, customerId });
  }

  /** Retrieves a customer by MongoDB _id */
  async getById(id: string): Promise<ICustomer> {
    const customer = await this.customerRepo.findById(id);
    if (!customer) throw AppError.notFound('Customer not found');
    return customer;
  }

  /** Lists customers with filtering and pagination */
  async list(query: CustomerFilterQuery): Promise<PaginatedResult<ICustomer>> {
    return this.customerRepo.findFiltered(query.search, query.loyaltyTier, {
      page: query.page,
      limit: query.limit,
    });
  }

  /** Updates an existing customer's fields */
  async update(id: string, data: UpdateCustomerDTO): Promise<ICustomer> {
    const updated = await this.customerRepo.updateById(id, data);
    if (!updated) throw AppError.notFound('Customer not found');
    return updated;
  }

  /** Permanently removes a customer record */
  async delete(id: string): Promise<void> {
    const deleted = await this.customerRepo.deleteById(id);
    if (!deleted) throw AppError.notFound('Customer not found');
  }

  /** Computes aggregate statistics for the customer dashboard cards */
  async getStats(): Promise<CustomerStatsDTO> {
    const [totalCustomers, activeCustomers, loyaltyMembers, avgSpendPerVisit] = await Promise.all([
      this.customerRepo.count(),
      this.customerRepo.countActive(),
      this.customerRepo.countLoyaltyMembers(),
      this.customerRepo.avgSpendPerVisit(),
    ]);

    return {
      totalCustomers,
      activeCustomers,
      loyaltyMembers,
      avgSpendPerVisit: Math.round(avgSpendPerVisit * 100) / 100,
    };
  }
}
