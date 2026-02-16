/**
 * RevenueController – revenue analytics endpoints.
 */
import { Request, Response } from 'express';
import { RevenueService } from '../services/RevenueService';

export class RevenueController {
  constructor(private readonly revenueService: RevenueService) {}

  /** GET /api/revenue/stats */
  getStats = async (_req: Request, res: Response): Promise<void> => {
    const stats = await this.revenueService.getStats();
    res.json({ success: true, data: stats });
  };

  /** GET /api/revenue/monthly-trend */
  getMonthlyTrend = async (_req: Request, res: Response): Promise<void> => {
    const data = await this.revenueService.getMonthlyTrend();
    res.json({ success: true, data });
  };

  /** GET /api/revenue/by-service */
  getByService = async (_req: Request, res: Response): Promise<void> => {
    const data = await this.revenueService.getByService();
    res.json({ success: true, data });
  };

  /** GET /api/revenue/daily */
  getDailyRevenue = async (_req: Request, res: Response): Promise<void> => {
    const data = await this.revenueService.getDailyRevenue();
    res.json({ success: true, data });
  };

  /** GET /api/revenue/payment-methods */
  getPaymentMethods = async (_req: Request, res: Response): Promise<void> => {
    const data = await this.revenueService.getPaymentMethods();
    res.json({ success: true, data });
  };

  /** GET /api/revenue/top-services */
  getTopServices = async (_req: Request, res: Response): Promise<void> => {
    const data = await this.revenueService.getTopServices();
    res.json({ success: true, data });
  };
}
