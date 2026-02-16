import { FilterQuery } from 'mongoose';
import { BaseRepository, PaginatedResult, PaginationOptions } from './BaseRepository';
import { Invoice, IInvoice } from '../entities/Invoice';
import { InvoiceStatus } from '../types/enums';

export class InvoiceRepository extends BaseRepository<IInvoice> {
  private static readonly SEARCH_FIELDS = ['customerName', 'invoiceId', 'service'];

  constructor() {
    super(Invoice);
  }

  /** Paginated list with search and status filter */
  async findFiltered(
    search?: string,
    status?: InvoiceStatus | 'all',
    options?: PaginationOptions,
  ): Promise<PaginatedResult<IInvoice>> {
    const filter: FilterQuery<IInvoice> = {
      ...this.buildSearchFilter(search ?? '', InvoiceRepository.SEARCH_FIELDS),
    };
    if (status && status !== 'all') {
      filter.status = status;
    }
    return this.findPaginated(filter, { ...options, sort: { date: -1 as const } });
  }

  /** Sum of totals grouped by invoice status */
  async sumByStatus(): Promise<Record<InvoiceStatus, number>> {
    const result = await this.aggregate<{ _id: InvoiceStatus; sum: number }>([
      { $group: { _id: '$status', sum: { $sum: '$total' } } },
    ]);

    const sums: Record<string, number> = {
      [InvoiceStatus.Paid]: 0,
      [InvoiceStatus.Pending]: 0,
      [InvoiceStatus.Overdue]: 0,
    };
    for (const r of result) {
      sums[r._id] = r.sum;
    }
    return sums as Record<InvoiceStatus, number>;
  }

  /** Revenue grouped by month for a given date range */
  async monthlyRevenue(startDate: Date, endDate: Date): Promise<{ month: string; revenue: number }[]> {
    return this.aggregate([
      {
        $match: {
          status: InvoiceStatus.Paid,
          date: { $gte: startDate, $lte: endDate },
        },
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$date' } },
          revenue: { $sum: '$total' },
        },
      },
      { $sort: { _id: 1 } },
      { $project: { month: '$_id', revenue: 1, _id: 0 } },
    ]);
  }

  /** Revenue grouped by service type */
  async revenueByService(): Promise<{ name: string; revenue: number }[]> {
    return this.aggregate([
      { $match: { status: InvoiceStatus.Paid } },
      { $group: { _id: '$service', revenue: { $sum: '$total' } } },
      { $sort: { revenue: -1 } },
      { $project: { name: '$_id', revenue: 1, _id: 0 } },
    ]);
  }

  /** Revenue grouped by payment method */
  async revenueByPaymentMethod(): Promise<{ name: string; amount: number }[]> {
    return this.aggregate([
      { $match: { status: InvoiceStatus.Paid, payMethod: { $ne: '—' } } },
      { $group: { _id: '$payMethod', amount: { $sum: '$total' } } },
      { $sort: { amount: -1 } },
      { $project: { name: '$_id', amount: 1, _id: 0 } },
    ]);
  }

  /** Daily revenue for the current week (Mon–Sun) */
  async dailyRevenueThisWeek(): Promise<number[]> {
    const now = new Date();
    const dayOfWeek = now.getDay(); // 0=Sun, 1=Mon, ...
    const monday = new Date(now);
    monday.setDate(now.getDate() - ((dayOfWeek + 6) % 7));
    monday.setHours(0, 0, 0, 0);

    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);
    sunday.setHours(23, 59, 59, 999);

    const result = await this.aggregate<{ dayOfWeek: number; revenue: number }>([
      { $match: { status: InvoiceStatus.Paid, date: { $gte: monday, $lte: sunday } } },
      { $group: { _id: { $dayOfWeek: '$date' }, revenue: { $sum: '$total' } } },
      { $project: { dayOfWeek: '$_id', revenue: 1, _id: 0 } },
    ]);

    // Map MongoDB's dayOfWeek (1=Sun..7=Sat) to Mon–Sun array
    const daily = new Array(7).fill(0);
    for (const r of result) {
      const idx = r.dayOfWeek === 1 ? 6 : r.dayOfWeek - 2; // Convert 1=Sun→6, 2=Mon→0, etc.
      daily[idx] = r.revenue;
    }
    return daily;
  }
}
