/**
 * SettingsService – manages business info, appearance, notification preferences,
 * system users, and support tickets.
 */
import {
  BusinessInfoRepository,
  AppearanceSettingsRepository,
  NotificationPreferencesRepository,
  SupportTicketRepository,
} from '../repositories/SettingsRepository';
import { UserRepository } from '../repositories/UserRepository';
import { IBusinessInfo, IAppearanceSettings, INotificationPreferences } from '../entities/Settings';
import { IUser } from '../entities/User';
import { ISupportTicket } from '../entities/SupportTicket';
import { AppError } from '../middleware/AppError';
import {
  BusinessInfoDTO,
  AppearanceSettingsDTO,
  NotificationPreferencesDTO,
  SupportTicketDTO,
} from '../types';

export class SettingsService {
  constructor(
    private readonly businessInfoRepo: BusinessInfoRepository,
    private readonly appearanceRepo: AppearanceSettingsRepository,
    private readonly notificationRepo: NotificationPreferencesRepository,
    private readonly userRepo: UserRepository,
    private readonly supportTicketRepo: SupportTicketRepository,
  ) {}

  // ────────────────────── Business Info ─────────────────────────

  async getBusinessInfo(): Promise<IBusinessInfo> {
    return this.businessInfoRepo.getOrCreate();
  }

  async updateBusinessInfo(data: Partial<BusinessInfoDTO>): Promise<IBusinessInfo> {
    const current = await this.businessInfoRepo.getOrCreate();
    const updated = await this.businessInfoRepo.updateById(String(current._id), data);
    if (!updated) throw AppError.notFound('Business info not found');
    return updated;
  }

  // ────────────────────── Appearance ────────────────────────────

  async getAppearance(userId: string): Promise<IAppearanceSettings> {
    return this.appearanceRepo.getByUserId(userId);
  }

  async updateAppearance(userId: string, data: Partial<AppearanceSettingsDTO>): Promise<IAppearanceSettings> {
    const current = await this.appearanceRepo.getByUserId(userId);
    const updated = await this.appearanceRepo.updateById(String(current._id), data);
    if (!updated) throw AppError.notFound('Appearance settings not found');
    return updated;
  }

  // ────────────────────── Notifications ─────────────────────────

  async getNotifications(userId: string): Promise<INotificationPreferences> {
    return this.notificationRepo.getByUserId(userId);
  }

  async updateNotifications(
    userId: string,
    data: Partial<NotificationPreferencesDTO>,
  ): Promise<INotificationPreferences> {
    const current = await this.notificationRepo.getByUserId(userId);
    const updated = await this.notificationRepo.updateById(String(current._id), data);
    if (!updated) throw AppError.notFound('Notification preferences not found');
    return updated;
  }

  // ────────────────────── System Users ──────────────────────────

  async listUsers(): Promise<IUser[]> {
    return this.userRepo.findAll();
  }

  async updateUser(id: string, data: Partial<IUser>): Promise<IUser> {
    const updated = await this.userRepo.updateById(id, data);
    if (!updated) throw AppError.notFound('User not found');
    return updated;
  }

  // ────────────────────── Support Tickets ───────────────────────

  async createSupportTicket(userId: string, data: SupportTicketDTO): Promise<ISupportTicket> {
    return this.supportTicketRepo.create({
      ...data,
      submittedBy: userId,
    } as unknown as Partial<ISupportTicket>);
  }
}
