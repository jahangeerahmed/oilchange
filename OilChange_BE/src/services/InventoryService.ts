/**
 * InventoryService – manages shop inventory, stock levels, and reorder alerts.
 */
import { InventoryRepository } from '../repositories/InventoryRepository';
import { IInventoryItem, computeStockStatus } from '../entities/InventoryItem';
import { AppError } from '../middleware/AppError';
import { generateId } from '../utils/idGenerator';
import {
  CreateInventoryItemDTO,
  UpdateInventoryItemDTO,
  InventoryStatsDTO,
  InventoryFilterQuery,
} from '../types';
import { StockStatus } from '../types/enums';
import { PaginatedResult } from '../repositories/BaseRepository';

export class InventoryService {
  constructor(private readonly inventoryRepo: InventoryRepository) {}

  /** Adds a new inventory item with auto-generated ID */
  async create(data: CreateInventoryItemDTO): Promise<IInventoryItem> {
    const itemId = await generateId('INV');
    return this.inventoryRepo.create({
      ...data,
      itemId,
      maxStock: data.stock * 2,  // sensible default for max stock
      status: computeStockStatus(data.stock, data.minStock),
      lastRestock: new Date(),
    });
  }

  /** Retrieves an inventory item by MongoDB _id */
  async getById(id: string): Promise<IInventoryItem> {
    const item = await this.inventoryRepo.findById(id);
    if (!item) throw AppError.notFound('Inventory item not found');
    return item;
  }

  /** Lists inventory with filtering and pagination */
  async list(query: InventoryFilterQuery): Promise<PaginatedResult<IInventoryItem>> {
    return this.inventoryRepo.findFiltered(query.search, query.category, {
      page: query.page,
      limit: query.limit,
    });
  }

  /** Updates inventory item details */
  async update(id: string, data: UpdateInventoryItemDTO): Promise<IInventoryItem> {
    const updated = await this.inventoryRepo.updateById(id, data);
    if (!updated) throw AppError.notFound('Inventory item not found');

    // Recompute stock status if stock or minStock changed
    if (data.stock !== undefined || data.minStock !== undefined) {
      updated.status = computeStockStatus(updated.stock, updated.minStock);
      await updated.save();
    }

    return updated;
  }

  /** Deletes an inventory item */
  async delete(id: string): Promise<void> {
    const deleted = await this.inventoryRepo.deleteById(id);
    if (!deleted) throw AppError.notFound('Inventory item not found');
  }

  /** Restocks an item to its max stock level */
  async reorder(id: string): Promise<IInventoryItem> {
    const item = await this.inventoryRepo.findById(id);
    if (!item) throw AppError.notFound('Inventory item not found');

    item.stock = item.maxStock || item.minStock * 3;
    item.lastRestock = new Date();
    item.status = StockStatus.Ok;
    await item.save();
    return item;
  }

  /** Computes aggregate inventory statistics */
  async getStats(): Promise<InventoryStatsDTO> {
    const [totalProducts, lowStock, critical] = await Promise.all([
      this.inventoryRepo.count(),
      this.inventoryRepo.countByStatus(StockStatus.Low),
      this.inventoryRepo.countByStatus(StockStatus.Critical),
    ]);

    return {
      totalProducts,
      inStock: totalProducts - lowStock - critical,
      lowStock,
      critical,
    };
  }
}
