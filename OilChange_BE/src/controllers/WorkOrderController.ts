/**
 * WorkOrderController – CRUD endpoints for the service pipeline.
 */
import { Request, Response } from 'express';
import { WorkOrderService } from '../services/WorkOrderService';

export class WorkOrderController {
  constructor(private readonly workOrderService: WorkOrderService) {}

  /** POST /api/work-orders */
  create = async (req: Request, res: Response): Promise<void> => {
    const wo = await this.workOrderService.create(req.body);
    res.status(201).json({ success: true, data: wo });
  };

  /** GET /api/work-orders */
  list = async (req: Request, res: Response): Promise<void> => {
    const result = await this.workOrderService.list({
      search: req.query.search as string,
      stage: req.query.stage as never,
      page: Number(req.query.page) || undefined,
      limit: Number(req.query.limit) || undefined,
    });
    res.json({ success: true, ...result });
  };

  /** GET /api/work-orders/stats */
  getStats = async (_req: Request, res: Response): Promise<void> => {
    const stats = await this.workOrderService.getStats();
    res.json({ success: true, data: stats });
  };

  /** GET /api/work-orders/:id */
  getById = async (req: Request, res: Response): Promise<void> => {
    const wo = await this.workOrderService.getById(String(req.params.id));
    res.json({ success: true, data: wo });
  };

  /** PUT /api/work-orders/:id */
  update = async (req: Request, res: Response): Promise<void> => {
    const wo = await this.workOrderService.update(String(req.params.id), req.body);
    res.json({ success: true, data: wo });
  };

  /** DELETE /api/work-orders/:id */
  delete = async (req: Request, res: Response): Promise<void> => {
    await this.workOrderService.delete(String(req.params.id));
    res.json({ success: true, message: 'Work order deleted' });
  };
}
