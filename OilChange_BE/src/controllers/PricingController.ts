/**
 * PricingController – manages service pricing packages, add-ons, and discounts.
 */
import { Request, Response } from 'express';
import { PricingService } from '../services/PricingService';

export class PricingController {
  constructor(private readonly pricingService: PricingService) {}

  // ────────────────────── Service Packages ──────────────────────

  /** GET /api/pricing/services */
  listServices = async (_req: Request, res: Response): Promise<void> => {
    const services = await this.pricingService.listServicePricing();
    res.json({ success: true, data: services });
  };

  /** POST /api/pricing/services */
  createService = async (req: Request, res: Response): Promise<void> => {
    const service = await this.pricingService.createServicePricing(req.body);
    res.status(201).json({ success: true, data: service });
  };

  /** PUT /api/pricing/services/:id */
  updateService = async (req: Request, res: Response): Promise<void> => {
    const service = await this.pricingService.updateServicePricing(String(req.params.id), req.body);
    res.json({ success: true, data: service });
  };

  /** DELETE /api/pricing/services/:id */
  deleteService = async (req: Request, res: Response): Promise<void> => {
    await this.pricingService.deleteServicePricing(String(req.params.id));
    res.json({ success: true, message: 'Service pricing removed' });
  };

  // ────────────────────── Add-ons ───────────────────────────────

  /** GET /api/pricing/addons */
  listAddons = async (_req: Request, res: Response): Promise<void> => {
    const addons = await this.pricingService.listAddons();
    res.json({ success: true, data: addons });
  };

  /** POST /api/pricing/addons */
  createAddon = async (req: Request, res: Response): Promise<void> => {
    const addon = await this.pricingService.createAddon(req.body);
    res.status(201).json({ success: true, data: addon });
  };

  /** PUT /api/pricing/addons/:id */
  updateAddon = async (req: Request, res: Response): Promise<void> => {
    const addon = await this.pricingService.updateAddon(String(req.params.id), req.body);
    res.json({ success: true, data: addon });
  };

  // ────────────────────── Discounts ─────────────────────────────

  /** GET /api/pricing/discounts */
  listDiscounts = async (_req: Request, res: Response): Promise<void> => {
    const discounts = await this.pricingService.listDiscounts();
    res.json({ success: true, data: discounts });
  };

  /** POST /api/pricing/discounts */
  createDiscount = async (req: Request, res: Response): Promise<void> => {
    const discount = await this.pricingService.createDiscount(req.body);
    res.status(201).json({ success: true, data: discount });
  };

  /** PUT /api/pricing/discounts/:id */
  updateDiscount = async (req: Request, res: Response): Promise<void> => {
    const discount = await this.pricingService.updateDiscount(String(req.params.id), req.body);
    res.json({ success: true, data: discount });
  };

  /** DELETE /api/pricing/discounts/:id */
  deleteDiscount = async (req: Request, res: Response): Promise<void> => {
    await this.pricingService.deleteDiscount(String(req.params.id));
    res.json({ success: true, message: 'Discount removed' });
  };
}
