/**
 * VehicleController – CRUD endpoints for vehicle management.
 */
import { Request, Response } from 'express';
import { VehicleService } from '../services/VehicleService';

export class VehicleController {
  constructor(private readonly vehicleService: VehicleService) {}

  /** POST /api/vehicles */
  create = async (req: Request, res: Response): Promise<void> => {
    const vehicle = await this.vehicleService.create(req.body);
    res.status(201).json({ success: true, data: vehicle });
  };

  /** GET /api/vehicles */
  list = async (req: Request, res: Response): Promise<void> => {
    const result = await this.vehicleService.list({
      search: req.query.search as string,
      status: req.query.status as never,
      page: Number(req.query.page) || undefined,
      limit: Number(req.query.limit) || undefined,
    });
    res.json({ success: true, ...result });
  };

  /** GET /api/vehicles/stats */
  getStats = async (_req: Request, res: Response): Promise<void> => {
    const stats = await this.vehicleService.getStats();
    res.json({ success: true, data: stats });
  };

  /** GET /api/vehicles/:id */
  getById = async (req: Request, res: Response): Promise<void> => {
    const vehicle = await this.vehicleService.getById(String(req.params.id));
    res.json({ success: true, data: vehicle });
  };

  /** PUT /api/vehicles/:id */
  update = async (req: Request, res: Response): Promise<void> => {
    const vehicle = await this.vehicleService.update(String(req.params.id), req.body);
    res.json({ success: true, data: vehicle });
  };

  /** DELETE /api/vehicles/:id */
  delete = async (req: Request, res: Response): Promise<void> => {
    await this.vehicleService.delete(String(req.params.id));
    res.json({ success: true, message: 'Vehicle deleted' });
  };
}
