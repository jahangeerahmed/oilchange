/**
 * SettingsController – business info, appearance, notifications, users, and support.
 */
import { Request, Response } from 'express';
import { SettingsService } from '../services/SettingsService';
import { AuthenticatedRequest } from '../types';

export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  // ────────────────────── Business Info ─────────────────────────

  /** GET /api/settings/business */
  getBusinessInfo = async (_req: Request, res: Response): Promise<void> => {
    const data = await this.settingsService.getBusinessInfo();
    res.json({ success: true, data });
  };

  /** PUT /api/settings/business */
  updateBusinessInfo = async (req: Request, res: Response): Promise<void> => {
    const data = await this.settingsService.updateBusinessInfo(req.body);
    res.json({ success: true, data });
  };

  // ────────────────────── Appearance ────────────────────────────

  /** GET /api/settings/appearance */
  getAppearance = async (req: Request, res: Response): Promise<void> => {
    const authReq = req as AuthenticatedRequest;
    const data = await this.settingsService.getAppearance(authReq.user!.id);
    res.json({ success: true, data });
  };

  /** PUT /api/settings/appearance */
  updateAppearance = async (req: Request, res: Response): Promise<void> => {
    const authReq = req as AuthenticatedRequest;
    const data = await this.settingsService.updateAppearance(authReq.user!.id, req.body);
    res.json({ success: true, data });
  };

  // ────────────────────── Notifications ─────────────────────────

  /** GET /api/settings/notifications */
  getNotifications = async (req: Request, res: Response): Promise<void> => {
    const authReq = req as AuthenticatedRequest;
    const data = await this.settingsService.getNotifications(authReq.user!.id);
    res.json({ success: true, data });
  };

  /** PUT /api/settings/notifications */
  updateNotifications = async (req: Request, res: Response): Promise<void> => {
    const authReq = req as AuthenticatedRequest;
    const data = await this.settingsService.updateNotifications(authReq.user!.id, req.body);
    res.json({ success: true, data });
  };

  // ────────────────────── System Users ──────────────────────────

  /** GET /api/settings/users */
  listUsers = async (_req: Request, res: Response): Promise<void> => {
    const users = await this.settingsService.listUsers();
    res.json({ success: true, data: users });
  };

  /** PUT /api/settings/users/:id */
  updateUser = async (req: Request, res: Response): Promise<void> => {
    const user = await this.settingsService.updateUser(String(req.params.id), req.body);
    res.json({ success: true, data: user });
  };

  // ────────────────────── Support Tickets ───────────────────────

  /** POST /api/support/ticket */
  createSupportTicket = async (req: Request, res: Response): Promise<void> => {
    const authReq = req as AuthenticatedRequest;
    const ticket = await this.settingsService.createSupportTicket(authReq.user!.id, req.body);
    res.status(201).json({ success: true, data: ticket });
  };
}
