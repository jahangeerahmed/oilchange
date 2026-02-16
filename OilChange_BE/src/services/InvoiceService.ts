/**
 * InvoiceService – manages billing records.
 * Automatically calculates subtotal, tax, and grand total from line items.
 */
import { InvoiceRepository } from '../repositories/InvoiceRepository';
import { IInvoice } from '../entities/Invoice';
import { AppError } from '../middleware/AppError';
import { generateYearlyId } from '../utils/idGenerator';
import {
  CreateInvoiceDTO,
  UpdateInvoiceDTO,
  InvoiceStatsDTO,
  InvoiceFilterQuery,
} from '../types';
import { InvoiceStatus } from '../types/enums';
import { TAX_RATE_DECIMAL } from '../utils/constants';
import { PaginatedResult } from '../repositories/BaseRepository';

export class InvoiceService {
  constructor(private readonly invoiceRepo: InvoiceRepository) {}

  /** Creates a new invoice, computing totals from line items */
  async create(data: CreateInvoiceDTO): Promise<IInvoice> {
    const invoiceId = await generateYearlyId('INV');
    const { subtotal, tax, total } = this.calculateTotals(data.items ?? []);

    return this.invoiceRepo.create({
      ...data,
      invoiceId,
      customerName: data.customer,
      subtotal,
      tax,
      total,
      date: new Date(),
    } as unknown as Partial<IInvoice>);
  }

  /** Retrieves an invoice by MongoDB _id */
  async getById(id: string): Promise<IInvoice> {
    const invoice = await this.invoiceRepo.findById(id);
    if (!invoice) throw AppError.notFound('Invoice not found');
    return invoice;
  }

  /** Lists invoices with filtering and pagination */
  async list(query: InvoiceFilterQuery): Promise<PaginatedResult<IInvoice>> {
    return this.invoiceRepo.findFiltered(query.search, query.status, {
      page: query.page,
      limit: query.limit,
    });
  }

  /** Updates invoice fields; recalculates totals if items change */
  async update(id: string, data: UpdateInvoiceDTO): Promise<IInvoice> {
    // Recalculate totals if items are being updated
    if (data.items) {
      const { subtotal, tax, total } = this.calculateTotals(data.items);
      Object.assign(data, { subtotal, tax, total });
    }

    const updated = await this.invoiceRepo.updateById(id, data);
    if (!updated) throw AppError.notFound('Invoice not found');
    return updated;
  }

  /** Deletes an invoice */
  async delete(id: string): Promise<void> {
    const deleted = await this.invoiceRepo.deleteById(id);
    if (!deleted) throw AppError.notFound('Invoice not found');
  }

  /** Computes aggregate invoice statistics */
  async getStats(): Promise<InvoiceStatsDTO> {
    const [totalInvoices, sums] = await Promise.all([
      this.invoiceRepo.count(),
      this.invoiceRepo.sumByStatus(),
    ]);

    return {
      totalInvoices,
      collected: Math.round(sums[InvoiceStatus.Paid] * 100) / 100,
      pending: Math.round(sums[InvoiceStatus.Pending] * 100) / 100,
      overdue: Math.round(sums[InvoiceStatus.Overdue] * 100) / 100,
    };
  }

  /** Calculates subtotal, tax, and grand total from a list of line items */
  private calculateTotals(items: { price: number }[]): { subtotal: number; tax: number; total: number } {
    const subtotal = items.reduce((sum, item) => sum + item.price, 0);
    const tax = Math.round(subtotal * TAX_RATE_DECIMAL * 100) / 100;
    const total = Math.round((subtotal + tax) * 100) / 100;
    return { subtotal, tax, total };
  }
}
