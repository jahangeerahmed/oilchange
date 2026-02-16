/**
 * InvoiceController – CRUD endpoints for billing and invoicing.
 */
import { Request, Response } from 'express';
import { InvoiceService } from '../services/InvoiceService';

export class InvoiceController {
  constructor(private readonly invoiceService: InvoiceService) {}

  /** POST /api/invoices */
  create = async (req: Request, res: Response): Promise<void> => {
    const invoice = await this.invoiceService.create(req.body);
    res.status(201).json({ success: true, data: invoice });
  };

  /** GET /api/invoices */
  list = async (req: Request, res: Response): Promise<void> => {
    const result = await this.invoiceService.list({
      search: req.query.search as string,
      status: req.query.status as never,
      page: Number(req.query.page) || undefined,
      limit: Number(req.query.limit) || undefined,
    });
    res.json({ success: true, ...result });
  };

  /** GET /api/invoices/stats */
  getStats = async (_req: Request, res: Response): Promise<void> => {
    const stats = await this.invoiceService.getStats();
    res.json({ success: true, data: stats });
  };

  /** GET /api/invoices/:id */
  getById = async (req: Request, res: Response): Promise<void> => {
    const invoice = await this.invoiceService.getById(String(req.params.id));
    res.json({ success: true, data: invoice });
  };

  /** PUT /api/invoices/:id */
  update = async (req: Request, res: Response): Promise<void> => {
    const invoice = await this.invoiceService.update(String(req.params.id), req.body);
    res.json({ success: true, data: invoice });
  };

  /** DELETE /api/invoices/:id */
  delete = async (req: Request, res: Response): Promise<void> => {
    await this.invoiceService.delete(String(req.params.id));
    res.json({ success: true, message: 'Invoice deleted' });
  };
}
