import { FilterQuery } from 'mongoose';
import { BaseRepository, PaginatedResult, PaginationOptions } from './BaseRepository';
import { Appointment, IAppointment } from '../entities/Appointment';
import { AppointmentStatus } from '../types/enums';

export class AppointmentRepository extends BaseRepository<IAppointment> {
  private static readonly SEARCH_FIELDS = ['customerName', 'vehicleDesc', 'appointmentId', 'tech'];

  constructor() {
    super(Appointment);
  }

  /** Paginated list with search, status, and date filters */
  async findFiltered(
    search?: string,
    status?: AppointmentStatus | 'all',
    date?: string,
    options?: PaginationOptions,
  ): Promise<PaginatedResult<IAppointment>> {
    const filter: FilterQuery<IAppointment> = {
      ...this.buildSearchFilter(search ?? '', AppointmentRepository.SEARCH_FIELDS),
    };
    if (status && status !== 'all') {
      filter.status = status;
    }
    if (date) {
      // Match appointments on a specific calendar day
      const start = new Date(date);
      start.setHours(0, 0, 0, 0);
      const end = new Date(date);
      end.setHours(23, 59, 59, 999);
      filter.date = { $gte: start, $lte: end };
    }
    return this.findPaginated(filter, { ...options, sort: { date: 1 as const } });
  }

  /** Count appointments by status */
  async countByStatus(status: AppointmentStatus): Promise<number> {
    return this.count({ status });
  }

  /** Find today's appointments */
  async findToday(): Promise<IAppointment[]> {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const end = new Date();
    end.setHours(23, 59, 59, 999);
    return this.findAll({ date: { $gte: start, $lte: end } });
  }

  /** Find upcoming appointments (today onwards, not completed) */
  async findUpcoming(limit = 5): Promise<IAppointment[]> {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    return this.model
      .find({ date: { $gte: now }, status: { $ne: AppointmentStatus.Completed } })
      .sort({ date: 1 })
      .limit(limit)
      .exec();
  }
}
