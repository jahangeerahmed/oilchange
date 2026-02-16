/**
 * AppointmentController – CRUD endpoints for appointment scheduling.
 */
import { Request, Response } from 'express';
import { AppointmentService } from '../services/AppointmentService';

export class AppointmentController {
  constructor(private readonly appointmentService: AppointmentService) {}

  /** POST /api/appointments */
  create = async (req: Request, res: Response): Promise<void> => {
    const appointment = await this.appointmentService.create(req.body);
    res.status(201).json({ success: true, data: appointment });
  };

  /** GET /api/appointments */
  list = async (req: Request, res: Response): Promise<void> => {
    const result = await this.appointmentService.list({
      search: req.query.search as string,
      status: req.query.status as never,
      date: req.query.date as string,
      page: Number(req.query.page) || undefined,
      limit: Number(req.query.limit) || undefined,
    });
    res.json({ success: true, ...result });
  };

  /** GET /api/appointments/stats */
  getStats = async (_req: Request, res: Response): Promise<void> => {
    const stats = await this.appointmentService.getStats();
    res.json({ success: true, data: stats });
  };

  /** GET /api/appointments/:id */
  getById = async (req: Request, res: Response): Promise<void> => {
    const appointment = await this.appointmentService.getById(String(req.params.id));
    res.json({ success: true, data: appointment });
  };

  /** PUT /api/appointments/:id */
  update = async (req: Request, res: Response): Promise<void> => {
    const appointment = await this.appointmentService.update(String(req.params.id), req.body);
    res.json({ success: true, data: appointment });
  };

  /** DELETE /api/appointments/:id */
  delete = async (req: Request, res: Response): Promise<void> => {
    await this.appointmentService.delete(String(req.params.id));
    res.json({ success: true, message: 'Appointment cancelled' });
  };
}
