/**
 * RevenueService – computes revenue analytics and financial summaries.
 * Aggregates data from invoices to produce charts and KPIs.
 */
import { InvoiceRepository } from '../repositories/InvoiceRepository';
import {
  RevenueStatsDTO,
  MonthlyTrendDTO,
  ServiceRevenueDTO,
  PaymentMethodDTO,
  TopServiceDTO,
} from '../types';
import { InvoiceStatus } from '../types/enums';
import { calcPercentage, formatCurrency } from '../utils/formatters';

export class RevenueService {
  constructor(private readonly invoiceRepo: InvoiceRepository) {}

  /** Computes headline revenue stats for the current month */
  async getStats(): Promise<RevenueStatsDTO> {
    const { startOfMonth, endOfMonth } = this.getCurrentMonthRange();

    const [monthlyData, totalTransactions] = await Promise.all([
      this.invoiceRepo.aggregate<{ total: number }>([
        { $match: { status: InvoiceStatus.Paid, date: { $gte: startOfMonth, $lte: endOfMonth } } },
        { $group: { _id: null, total: { $sum: '$total' }, count: { $sum: 1 } } },
      ]),
      this.invoiceRepo.count({ status: InvoiceStatus.Paid }),
    ]);

    const monthlyRevenue = monthlyData[0]?.total ?? 0;
    const dayOfMonth = new Date().getDate();

    return {
      monthlyRevenue: Math.round(monthlyRevenue),
      dailyAverage: dayOfMonth > 0 ? Math.round(monthlyRevenue / dayOfMonth) : 0,
      totalTransactions,
      avgTransaction: totalTransactions > 0
        ? Math.round((monthlyRevenue / totalTransactions) * 100) / 100
        : 0,
    };
  }

  /** Returns monthly revenue trend for the last 6 months */
  async getMonthlyTrend(): Promise<MonthlyTrendDTO[]> {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - 5);
    startDate.setDate(1);
    startDate.setHours(0, 0, 0, 0);

    const raw = await this.invoiceRepo.monthlyRevenue(startDate, endDate);

    // Convert YYYY-MM keys to short month names
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return raw.map((r) => {
      const monthIndex = parseInt(r.month.split('-')[1], 10) - 1;
      return { month: monthNames[monthIndex], revenue: Math.round(r.revenue) };
    });
  }

  /** Revenue breakdown by service type with percentages */
  async getByService(): Promise<ServiceRevenueDTO[]> {
    const raw = await this.invoiceRepo.revenueByService();
    const totalRevenue = raw.reduce((sum, r) => sum + r.revenue, 0);

    return raw.map((r) => ({
      name: r.name,
      revenue: Math.round(r.revenue),
      pct: calcPercentage(r.revenue, totalRevenue),
    }));
  }

  /** Daily revenue for the current week (Mon–Sun) */
  async getDailyRevenue(): Promise<number[]> {
    return this.invoiceRepo.dailyRevenueThisWeek();
  }

  /** Revenue by payment method with percentages */
  async getPaymentMethods(): Promise<PaymentMethodDTO[]> {
    const raw = await this.invoiceRepo.revenueByPaymentMethod();
    const totalAmount = raw.reduce((sum, r) => sum + r.amount, 0);

    return raw.map((r) => ({
      name: r.name,
      amount: Math.round(r.amount),
      pct: calcPercentage(r.amount, totalAmount),
    }));
  }

  /** Top performing services by count and revenue */
  async getTopServices(): Promise<TopServiceDTO[]> {
    const result = await this.invoiceRepo.aggregate<{ name: string; count: number; revenue: number }>([
      { $match: { status: InvoiceStatus.Paid } },
      { $group: { _id: '$service', count: { $sum: 1 }, revenue: { $sum: '$total' } } },
      { $sort: { revenue: -1 } },
      { $limit: 6 },
      { $project: { name: '$_id', count: 1, revenue: 1, _id: 0 } },
    ]);

    return result.map((r) => ({
      name: r.name,
      count: r.count,
      revenue: formatCurrency(r.revenue),
    }));
  }

  /** Helper to get the date range for the current month */
  private getCurrentMonthRange(): { startOfMonth: Date; endOfMonth: Date } {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
    return { startOfMonth, endOfMonth };
  }
}
