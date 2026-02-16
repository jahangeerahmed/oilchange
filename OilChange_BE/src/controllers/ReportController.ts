/**
 * ReportController – report generation, listing, and scheduling endpoints.
 */
import { Request, Response } from 'express';
import { ReportService } from '../services/ReportService';

export class ReportController {
  constructor(private readonly reportService: ReportService) {}

  /** GET /api/reports/types */
  getTypes = async (_req: Request, res: Response): Promise<void> => {
    const types = await this.reportService.getReportTypes();
    res.json({ success: true, data: types });
  };

  /** POST /api/reports/generate */
  generate = async (req: Request, res: Response): Promise<void> => {
    const report = await this.reportService.generateReport(req.body);
    res.status(201).json({ success: true, data: report });
  };

  /** GET /api/reports/recent */
  getRecent = async (_req: Request, res: Response): Promise<void> => {
    const reports = await this.reportService.getRecentReports();
    res.json({ success: true, data: reports });
  };

  /** GET /api/reports/scheduled */
  getScheduled = async (_req: Request, res: Response): Promise<void> => {
    const reports = await this.reportService.getScheduledReports();
    res.json({ success: true, data: reports });
  };

  /** POST /api/reports/scheduled */
  createScheduled = async (req: Request, res: Response): Promise<void> => {
    const report = await this.reportService.createScheduledReport(req.body);
    res.status(201).json({ success: true, data: report });
  };

  /** PUT /api/reports/scheduled/:id */
  updateScheduled = async (req: Request, res: Response): Promise<void> => {
    const report = await this.reportService.updateScheduledReport(String(req.params.id), req.body);
    res.json({ success: true, data: report });
  };
}
