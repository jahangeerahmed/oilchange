/**
 * AppointmentService – business logic for scheduling and managing appointments.
 * Enforces the valid status transition: scheduled → confirmed → in-progress → completed.
 */
import { AppointmentRepository } from '../repositories/AppointmentRepository';
import { IAppointment } from '../entities/Appointment';
import { AppError } from '../middleware/AppError';
import { generateId } from '../utils/idGenerator';
import {
  CreateAppointmentDTO,
  UpdateAppointmentDTO,
  AppointmentStatsDTO,
  AppointmentFilterQuery,
} from '../types';
import { AppointmentStatus } from '../types/enums';
import { PaginatedResult } from '../repositories/BaseRepository';

/** Defines the allowed status transitions */
const STATUS_TRANSITIONS: Record<AppointmentStatus, AppointmentStatus | null> = {
  [AppointmentStatus.Scheduled]: AppointmentStatus.Confirmed,
  [AppointmentStatus.Confirmed]: AppointmentStatus.InProgress,
  [AppointmentStatus.InProgress]: AppointmentStatus.Completed,
  [AppointmentStatus.Completed]: null, // terminal state
};

export class AppointmentService {
  constructor(private readonly appointmentRepo: AppointmentRepository) {}

  /** Creates a new appointment with auto-generated ID */
  async create(data: CreateAppointmentDTO): Promise<IAppointment> {
    const appointmentId = await generateId('APT');
    return this.appointmentRepo.create({
      ...data,
      appointmentId,
      customerName: data.customer,
      service: data.serviceType,
      date: new Date(data.date),
      priority: data.priority?.toLowerCase() as IAppointment['priority'],
    } as unknown as Partial<IAppointment>);
  }

  /** Retrieves an appointment by MongoDB _id */
  async getById(id: string): Promise<IAppointment> {
    const apt = await this.appointmentRepo.findById(id);
    if (!apt) throw AppError.notFound('Appointment not found');
    return apt;
  }

  /** Lists appointments with filtering and pagination */
  async list(query: AppointmentFilterQuery): Promise<PaginatedResult<IAppointment>> {
    return this.appointmentRepo.findFiltered(query.search, query.status, query.date, {
      page: query.page,
      limit: query.limit,
    });
  }

  /** Updates appointment details; validates status transitions if status is changing */
  async update(id: string, data: UpdateAppointmentDTO): Promise<IAppointment> {
    if (data.status) {
      await this.validateStatusTransition(id, data.status);
    }
    if (data.priority) {
      data.priority = data.priority.toLowerCase() as UpdateAppointmentDTO['priority'];
    }
    const updated = await this.appointmentRepo.updateById(id, data);
    if (!updated) throw AppError.notFound('Appointment not found');
    return updated;
  }

  /** Deletes (cancels) an appointment */
  async delete(id: string): Promise<void> {
    const deleted = await this.appointmentRepo.deleteById(id);
    if (!deleted) throw AppError.notFound('Appointment not found');
  }

  /** Computes aggregate statistics by status */
  async getStats(): Promise<AppointmentStatsDTO> {
    const [scheduled, confirmed, inProgress, completed] = await Promise.all([
      this.appointmentRepo.countByStatus(AppointmentStatus.Scheduled),
      this.appointmentRepo.countByStatus(AppointmentStatus.Confirmed),
      this.appointmentRepo.countByStatus(AppointmentStatus.InProgress),
      this.appointmentRepo.countByStatus(AppointmentStatus.Completed),
    ]);

    return {
      scheduled,
      confirmed,
      inProgress,
      completed,
      total: scheduled + confirmed + inProgress + completed,
    };
  }

  /** Ensures the requested status transition is valid */
  private async validateStatusTransition(id: string, newStatus: AppointmentStatus): Promise<void> {
    const appointment = await this.appointmentRepo.findById(id);
    if (!appointment) throw AppError.notFound('Appointment not found');

    const allowedNext = STATUS_TRANSITIONS[appointment.status];
    if (allowedNext !== newStatus) {
      throw AppError.badRequest(
        `Cannot transition from "${appointment.status}" to "${newStatus}". Expected: "${allowedNext}"`,
      );
    }
  }
}
