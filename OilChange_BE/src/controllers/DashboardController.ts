/**
 * DashboardController – serves the aggregated dashboard data.
 */
import { Request, Response } from 'express';
import { DashboardService } from '../services/DashboardService';

export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  /** GET /api/dashboard */
  getDashboard = async (_req: Request, res: Response): Promise<void> => {
    const data = await this.dashboardService.getDashboardData();
    res.json({ success: true, data });
  };
}
