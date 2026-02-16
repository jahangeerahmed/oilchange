import { FilterQuery } from 'mongoose';
import { BaseRepository, PaginatedResult, PaginationOptions } from './BaseRepository';
import { Customer, ICustomer } from '../entities/Customer';
import { LoyaltyTier, CustomerStatus } from '../types/enums';

export class CustomerRepository extends BaseRepository<ICustomer> {
  private static readonly SEARCH_FIELDS = ['name', 'email', 'phone', 'customerId'];

  constructor() {
    super(Customer);
  }

  /** Paginated list with optional text search and loyalty tier filter */
  async findFiltered(
    search?: string,
    loyaltyTier?: LoyaltyTier | 'all',
    options?: PaginationOptions,
  ): Promise<PaginatedResult<ICustomer>> {
    const filter: FilterQuery<ICustomer> = {
      ...this.buildSearchFilter(search ?? '', CustomerRepository.SEARCH_FIELDS),
    };
    if (loyaltyTier && loyaltyTier !== 'all') {
      filter.loyaltyTier = loyaltyTier;
    }
    return this.findPaginated(filter, options);
  }

  /** Find customer by the human-readable customerId (e.g. "CUS-001") */
  async findByCustomerId(customerId: string): Promise<ICustomer | null> {
    return this.findOne({ customerId });
  }

  /** Count active customers */
  async countActive(): Promise<number> {
    return this.count({ status: CustomerStatus.Active });
  }

  /** Count customers with a loyalty tier above Bronze (i.e. loyalty members) */
  async countLoyaltyMembers(): Promise<number> {
    return this.count({ loyaltyTier: { $ne: LoyaltyTier.Bronze } });
  }

  /** Calculate average spend per visit across all customers */
  async avgSpendPerVisit(): Promise<number> {
    const result = await this.aggregate<{ avg: number }>([
      { $match: { visits: { $gt: 0 } } },
      { $group: { _id: null, avg: { $avg: { $divide: ['$totalSpent', '$visits'] } } } },
    ]);
    return result[0]?.avg ?? 0;
  }
}
