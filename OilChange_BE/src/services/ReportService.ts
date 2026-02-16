/**
 * ReportService – manages report types, generation, and scheduling.
 */
import {
  ReportTypeRepository,
  GeneratedReportRepository,
  ScheduledReportRepository,
} from '../repositories/SettingsRepository';
import { IReportType } from '../entities/Report';
import { IGeneratedReport } from '../entities/Report';
import { IScheduledReport } from '../entities/Report';
import { AppError } from '../middleware/AppError';
import {
  GenerateReportDTO,
  CreateScheduledReportDTO,
} from '../types';

export class ReportService {
  constructor(
    private readonly reportTypeRepo: ReportTypeRepository,
    private readonly generatedReportRepo: GeneratedReportRepository,
    private readonly scheduledReportRepo: ScheduledReportRepository,
  ) {}

  /** Lists all available report type templates */
  async getReportTypes(): Promise<IReportType[]> {
    return this.reportTypeRepo.findAll();
  }

  /**
   * Generates a report record.
   * In production, this would trigger actual report file generation.
   */
  async generateReport(data: GenerateReportDTO): Promise<IGeneratedReport> {
    const reportType = await this.reportTypeRepo.findOne({ reportTypeId: data.reportTypeId });
    if (!reportType) throw AppError.notFound('Report type not found');

    // Update last generated timestamp on the report type
    await this.reportTypeRepo.updateById(String(reportType._id), { lastGenerated: new Date() });

    // Create a generated report record
    return this.generatedReportRepo.create({
      name: reportType.name,
      type: reportType.category,
      date: new Date(),
      size: `${Math.floor(Math.random() * 500) + 50} KB`,
      format: data.format,
      status: 'ready',
    });
  }

  /** Lists recently generated reports, newest first */
  async getRecentReports(limit = 10): Promise<IGeneratedReport[]> {
    const filter = {};
    return this.generatedReportRepo.findPaginated(filter, {
      limit,
      sort: { date: -1 },
    }).then((result) => result.data);
  }

  /** Lists all scheduled report configurations */
  async getScheduledReports(): Promise<IScheduledReport[]> {
    return this.scheduledReportRepo.findAll();
  }

  /** Creates a new scheduled report */
  async createScheduledReport(data: CreateScheduledReportDTO): Promise<IScheduledReport> {
    return this.scheduledReportRepo.create({ ...data, active: true });
  }

  /** Updates a scheduled report */
  async updateScheduledReport(id: string, data: Partial<IScheduledReport>): Promise<IScheduledReport> {
    const updated = await this.scheduledReportRepo.updateById(id, data);
    if (!updated) throw AppError.notFound('Scheduled report not found');
    return updated;
  }
}
