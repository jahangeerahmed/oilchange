import { BaseRepository } from './BaseRepository';
import { ServicePricing, IServicePricing } from '../entities/ServicePricing';
import { Addon, IAddon } from '../entities/Addon';
import { Discount, IDiscount } from '../entities/Discount';

/** Repository for service pricing packages */
export class ServicePricingRepository extends BaseRepository<IServicePricing> {
  constructor() {
    super(ServicePricing);
  }

  /** Find by human-readable servicePricingId */
  async findByServicePricingId(id: string): Promise<IServicePricing | null> {
    return this.findOne({ servicePricingId: id });
  }
}

/** Repository for add-on services */
export class AddonRepository extends BaseRepository<IAddon> {
  constructor() {
    super(Addon);
  }
}

/** Repository for discount codes */
export class DiscountRepository extends BaseRepository<IDiscount> {
  constructor() {
    super(Discount);
  }

  /** Find a discount by its promo code */
  async findByCode(code: string): Promise<IDiscount | null> {
    return this.findOne({ code: code.toUpperCase() });
  }
}
