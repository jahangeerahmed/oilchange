/**
 * CustomerController – CRUD endpoints for customer management.
 */
import { Request, Response } from 'express';
import { CustomerService } from '../services/CustomerService';

export class CustomerController {
  constructor(private readonly customerService: CustomerService) {}

  /** POST /api/customers */
  create = async (req: Request, res: Response): Promise<void> => {
    const customer = await this.customerService.create(req.body);
    res.status(201).json({ success: true, data: customer });
  };

  /** GET /api/customers */
  list = async (req: Request, res: Response): Promise<void> => {
    const result = await this.customerService.list({
      search: req.query.search as string,
      loyaltyTier: req.query.loyaltyTier as never,
      page: Number(req.query.page) || undefined,
      limit: Number(req.query.limit) || undefined,
    });
    res.json({ success: true, ...result });
  };

  /** GET /api/customers/stats */
  getStats = async (_req: Request, res: Response): Promise<void> => {
    const stats = await this.customerService.getStats();
    res.json({ success: true, data: stats });
  };

  /** GET /api/customers/:id */
  getById = async (req: Request, res: Response): Promise<void> => {
    const customer = await this.customerService.getById(String(req.params.id));
    res.json({ success: true, data: customer });
  };

  /** PUT /api/customers/:id */
  update = async (req: Request, res: Response): Promise<void> => {
    const customer = await this.customerService.update(String(req.params.id), req.body);
    res.json({ success: true, data: customer });
  };

  /** DELETE /api/customers/:id */
  delete = async (req: Request, res: Response): Promise<void> => {
    await this.customerService.delete(String(req.params.id));
    res.json({ success: true, message: 'Customer deleted' });
  };
}
