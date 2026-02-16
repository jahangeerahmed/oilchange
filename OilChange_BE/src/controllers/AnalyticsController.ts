/**
 * AnalyticsController – KPIs, trends, and analytical data endpoints.
 */
import { Request, Response } from 'express';
import { AnalyticsService } from '../services/AnalyticsService';

export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  /** GET /api/analytics/kpis */
  getKpis = async (_req: Request, res: Response): Promise<void> => {
    const data = await this.analyticsService.getKpis();
    res.json({ success: true, data });
  };

  /** GET /api/analytics/monthly-trends */
  getMonthlyTrends = async (_req: Request, res: Response): Promise<void> => {
    const data = await this.analyticsService.getMonthlyTrends();
    res.json({ success: true, data });
  };

  /** GET /api/analytics/peak-hours */
  getPeakHours = async (_req: Request, res: Response): Promise<void> => {
    const data = await this.analyticsService.getPeakHours();
    res.json({ success: true, data });
  };

  /** GET /api/analytics/service-popularity */
  getServicePopularity = async (_req: Request, res: Response): Promise<void> => {
    const data = await this.analyticsService.getServicePopularity();
    res.json({ success: true, data });
  };

  /** GET /api/analytics/customer-segments */
  getCustomerSegments = async (_req: Request, res: Response): Promise<void> => {
    const data = await this.analyticsService.getCustomerSegments();
    res.json({ success: true, data });
  };
}
