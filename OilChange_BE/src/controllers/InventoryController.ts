/**
 * InventoryController – CRUD endpoints for inventory management.
 */
import { Request, Response } from 'express';
import { InventoryService } from '../services/InventoryService';

export class InventoryController {
  constructor(private readonly inventoryService: InventoryService) {}

  /** POST /api/inventory */
  create = async (req: Request, res: Response): Promise<void> => {
    const item = await this.inventoryService.create(req.body);
    res.status(201).json({ success: true, data: item });
  };

  /** GET /api/inventory */
  list = async (req: Request, res: Response): Promise<void> => {
    const result = await this.inventoryService.list({
      search: req.query.search as string,
      category: req.query.category as never,
      page: Number(req.query.page) || undefined,
      limit: Number(req.query.limit) || undefined,
    });
    res.json({ success: true, ...result });
  };

  /** GET /api/inventory/stats */
  getStats = async (_req: Request, res: Response): Promise<void> => {
    const stats = await this.inventoryService.getStats();
    res.json({ success: true, data: stats });
  };

  /** GET /api/inventory/:id */
  getById = async (req: Request, res: Response): Promise<void> => {
    const item = await this.inventoryService.getById(String(req.params.id));
    res.json({ success: true, data: item });
  };

  /** PUT /api/inventory/:id */
  update = async (req: Request, res: Response): Promise<void> => {
    const item = await this.inventoryService.update(String(req.params.id), req.body);
    res.json({ success: true, data: item });
  };

  /** DELETE /api/inventory/:id */
  delete = async (req: Request, res: Response): Promise<void> => {
    await this.inventoryService.delete(String(req.params.id));
    res.json({ success: true, message: 'Inventory item removed' });
  };

  /** POST /api/inventory/:id/reorder */
  reorder = async (req: Request, res: Response): Promise<void> => {
    const item = await this.inventoryService.reorder(String(req.params.id));
    res.json({ success: true, data: item });
  };
}
