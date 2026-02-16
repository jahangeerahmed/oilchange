import { FilterQuery } from 'mongoose';
import { BaseRepository, PaginatedResult, PaginationOptions } from './BaseRepository';
import { InventoryItem, IInventoryItem } from '../entities/InventoryItem';
import { InventoryCategory, StockStatus } from '../types/enums';

export class InventoryRepository extends BaseRepository<IInventoryItem> {
  private static readonly SEARCH_FIELDS = ['name', 'itemId', 'supplier'];

  constructor() {
    super(InventoryItem);
  }

  /** Paginated list with search and category filter */
  async findFiltered(
    search?: string,
    category?: InventoryCategory | 'all',
    options?: PaginationOptions,
  ): Promise<PaginatedResult<IInventoryItem>> {
    const filter: FilterQuery<IInventoryItem> = {
      ...this.buildSearchFilter(search ?? '', InventoryRepository.SEARCH_FIELDS),
    };
    if (category && category !== 'all') {
      filter.category = category;
    }
    return this.findPaginated(filter, options);
  }

  /** Count items by stock status */
  async countByStatus(status: StockStatus): Promise<number> {
    return this.count({ status });
  }

  /** Find items that are below their minimum stock threshold (for alerts) */
  async findLowStockItems(limit = 10): Promise<IInventoryItem[]> {
    return this.model
      .find({ status: { $in: [StockStatus.Low, StockStatus.Critical] } })
      .sort({ stock: 1 })
      .limit(limit)
      .exec();
  }
}
