/**
 * PricingService – manages service packages, add-ons, and discount codes.
 */
import {
  ServicePricingRepository,
  AddonRepository,
  DiscountRepository,
} from '../repositories/PricingRepository';
import { IServicePricing } from '../entities/ServicePricing';
import { IAddon } from '../entities/Addon';
import { IDiscount } from '../entities/Discount';
import { AppError } from '../middleware/AppError';
import { generateId } from '../utils/idGenerator';
import {
  CreateServicePricingDTO,
  UpdateServicePricingDTO,
  CreateAddonDTO,
  UpdateAddonDTO,
  CreateDiscountDTO,
  UpdateDiscountDTO,
} from '../types';

export class PricingService {
  constructor(
    private readonly servicePricingRepo: ServicePricingRepository,
    private readonly addonRepo: AddonRepository,
    private readonly discountRepo: DiscountRepository,
  ) {}

  // ────────────────────── Service Packages ──────────────────────

  async createServicePricing(data: CreateServicePricingDTO): Promise<IServicePricing> {
    const servicePricingId = await generateId('SVC');
    return this.servicePricingRepo.create({ ...data, servicePricingId });
  }

  async listServicePricing(): Promise<IServicePricing[]> {
    return this.servicePricingRepo.findAll();
  }

  async updateServicePricing(id: string, data: UpdateServicePricingDTO): Promise<IServicePricing> {
    const updated = await this.servicePricingRepo.updateById(id, data);
    if (!updated) throw AppError.notFound('Service pricing not found');
    return updated;
  }

  async deleteServicePricing(id: string): Promise<void> {
    const deleted = await this.servicePricingRepo.deleteById(id);
    if (!deleted) throw AppError.notFound('Service pricing not found');
  }

  // ────────────────────── Add-ons ───────────────────────────────

  async createAddon(data: CreateAddonDTO): Promise<IAddon> {
    return this.addonRepo.create(data);
  }

  async listAddons(): Promise<IAddon[]> {
    return this.addonRepo.findAll();
  }

  async updateAddon(id: string, data: UpdateAddonDTO): Promise<IAddon> {
    const updated = await this.addonRepo.updateById(id, data);
    if (!updated) throw AppError.notFound('Add-on not found');
    return updated;
  }

  // ────────────────────── Discounts ─────────────────────────────

  async createDiscount(data: CreateDiscountDTO): Promise<IDiscount> {
    return this.discountRepo.create(data);
  }

  async listDiscounts(): Promise<IDiscount[]> {
    return this.discountRepo.findAll();
  }

  async updateDiscount(id: string, data: UpdateDiscountDTO): Promise<IDiscount> {
    const updated = await this.discountRepo.updateById(id, data);
    if (!updated) throw AppError.notFound('Discount not found');
    return updated;
  }

  async deleteDiscount(id: string): Promise<void> {
    const deleted = await this.discountRepo.deleteById(id);
    if (!deleted) throw AppError.notFound('Discount not found');
  }
}
