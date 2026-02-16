/**
 * WorkOrderService – manages the service pipeline (pending → progress → qc → completed).
 * Each work order represents an active job being performed in the shop.
 */
import { WorkOrderRepository } from '../repositories/WorkOrderRepository';
import { IWorkOrder } from '../entities/WorkOrder';
import { AppError } from '../middleware/AppError';
import { generateYearlyId } from '../utils/idGenerator';
import {
  CreateWorkOrderDTO,
  UpdateWorkOrderDTO,
  WorkOrderStatsDTO,
  WorkOrderFilterQuery,
} from '../types';
import { WorkOrderStage } from '../types/enums';
import { PaginatedResult } from '../repositories/BaseRepository';

/** Valid stage transitions for the service pipeline */
const STAGE_TRANSITIONS: Record<WorkOrderStage, WorkOrderStage | null> = {
  [WorkOrderStage.Pending]: WorkOrderStage.InProgress,
  [WorkOrderStage.InProgress]: WorkOrderStage.QualityCheck,
  [WorkOrderStage.QualityCheck]: WorkOrderStage.Completed,
  [WorkOrderStage.Completed]: null,
};

export class WorkOrderService {
  constructor(private readonly workOrderRepo: WorkOrderRepository) {}

  /** Creates a new work order with a year-prefixed ID */
  async create(data: CreateWorkOrderDTO): Promise<IWorkOrder> {
    const workOrderId = await generateYearlyId('WO');
    return this.workOrderRepo.create({
      ...data,
      workOrderId,
      customerName: data.customer,
      service: data.serviceType,
      time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true }),
      priority: data.priority?.toLowerCase() as IWorkOrder['priority'],
    } as unknown as Partial<IWorkOrder>);
  }

  /** Retrieves a work order by MongoDB _id */
  async getById(id: string): Promise<IWorkOrder> {
    const wo = await this.workOrderRepo.findById(id);
    if (!wo) throw AppError.notFound('Work order not found');
    return wo;
  }

  /** Lists work orders with filtering and pagination */
  async list(query: WorkOrderFilterQuery): Promise<PaginatedResult<IWorkOrder>> {
    return this.workOrderRepo.findFiltered(query.search, query.stage, {
      page: query.page,
      limit: query.limit,
    });
  }

  /** Updates work order fields; validates stage transitions */
  async update(id: string, data: UpdateWorkOrderDTO): Promise<IWorkOrder> {
    if (data.stage) {
      await this.validateStageTransition(id, data.stage);

      // Automatically set completedAt when transitioning to completed
      if (data.stage === WorkOrderStage.Completed) {
        (data as Record<string, unknown>).completedAt = new Date();
      }
    }

    if (data.priority) {
      data.priority = data.priority.toLowerCase() as UpdateWorkOrderDTO['priority'];
    }

    const updated = await this.workOrderRepo.updateById(id, data);
    if (!updated) throw AppError.notFound('Work order not found');
    return updated;
  }

  /** Deletes a work order */
  async delete(id: string): Promise<void> {
    const deleted = await this.workOrderRepo.deleteById(id);
    if (!deleted) throw AppError.notFound('Work order not found');
  }

  /** Computes aggregate stats by stage + today's revenue */
  async getStats(): Promise<WorkOrderStatsDTO> {
    const [pending, inProgress, qualityCheck, completed, todaysRevenue] = await Promise.all([
      this.workOrderRepo.countByStage(WorkOrderStage.Pending),
      this.workOrderRepo.countByStage(WorkOrderStage.InProgress),
      this.workOrderRepo.countByStage(WorkOrderStage.QualityCheck),
      this.workOrderRepo.countByStage(WorkOrderStage.Completed),
      this.workOrderRepo.todaysRevenue(),
    ]);

    return { pending, inProgress, qualityCheck, completed, todaysRevenue };
  }

  /** Ensures the requested stage transition follows the pipeline order */
  private async validateStageTransition(id: string, newStage: WorkOrderStage): Promise<void> {
    const wo = await this.workOrderRepo.findById(id);
    if (!wo) throw AppError.notFound('Work order not found');

    const allowedNext = STAGE_TRANSITIONS[wo.stage];
    if (allowedNext !== newStage) {
      throw AppError.badRequest(
        `Cannot transition from "${wo.stage}" to "${newStage}". Expected: "${allowedNext}"`,
      );
    }
  }
}
