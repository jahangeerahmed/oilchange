import { BaseRepository } from './BaseRepository';
import { BusinessInfo, IBusinessInfo } from '../entities/Settings';
import { AppearanceSettings, IAppearanceSettings } from '../entities/Settings';
import { NotificationPreferences, INotificationPreferences } from '../entities/Settings';
import { ReportType, IReportType } from '../entities/Report';
import { GeneratedReport, IGeneratedReport } from '../entities/Report';
import { ScheduledReport, IScheduledReport } from '../entities/Report';
import { SupportTicket, ISupportTicket } from '../entities/SupportTicket';

/** Singleton business info – upserts on save */
export class BusinessInfoRepository extends BaseRepository<IBusinessInfo> {
  constructor() {
    super(BusinessInfo);
  }

  /** Returns the single business info document, creating a default if none exists */
  async getOrCreate(): Promise<IBusinessInfo> {
    let doc = await this.model.findOne().exec();
    if (!doc) {
      doc = await this.model.create({} as IBusinessInfo);
    }
    return doc!;
  }
}

/** Per-user appearance settings */
export class AppearanceSettingsRepository extends BaseRepository<IAppearanceSettings> {
  constructor() {
    super(AppearanceSettings);
  }

  /** Get settings for a specific user, creating defaults if needed */
  async getByUserId(userId: string): Promise<IAppearanceSettings> {
    let doc = await this.findOne({ userId } as Record<string, unknown>);
    if (!doc) {
      doc = await this.model.create({ userId } as unknown as IAppearanceSettings);
    }
    return doc!;
  }
}

/** Per-user notification preferences */
export class NotificationPreferencesRepository extends BaseRepository<INotificationPreferences> {
  constructor() {
    super(NotificationPreferences);
  }

  /** Get preferences for a specific user, creating defaults if needed */
  async getByUserId(userId: string): Promise<INotificationPreferences> {
    let doc = await this.findOne({ userId } as Record<string, unknown>);
    if (!doc) {
      doc = await this.model.create({ userId } as unknown as INotificationPreferences);
    }
    return doc!;
  }
}

/** Report type templates */
export class ReportTypeRepository extends BaseRepository<IReportType> {
  constructor() {
    super(ReportType);
  }
}

/** Generated report records */
export class GeneratedReportRepository extends BaseRepository<IGeneratedReport> {
  constructor() {
    super(GeneratedReport);
  }
}

/** Scheduled report configurations */
export class ScheduledReportRepository extends BaseRepository<IScheduledReport> {
  constructor() {
    super(ScheduledReport);
  }
}

/** Support tickets */
export class SupportTicketRepository extends BaseRepository<ISupportTicket> {
  constructor() {
    super(SupportTicket);
  }
}
