import { FilterQuery } from 'mongoose';
import { BaseRepository, PaginatedResult, PaginationOptions } from './BaseRepository';
import { WorkOrder, IWorkOrder } from '../entities/WorkOrder';
import { WorkOrderStage } from '../types/enums';

export class WorkOrderRepository extends BaseRepository<IWorkOrder> {
  private static readonly SEARCH_FIELDS = ['customerName', 'vehicleDesc', 'workOrderId', 'tech'];

  constructor() {
    super(WorkOrder);
  }

  /** Paginated list with search and stage filter */
  async findFiltered(
    search?: string,
    stage?: WorkOrderStage | 'all',
    options?: PaginationOptions,
  ): Promise<PaginatedResult<IWorkOrder>> {
    const filter: FilterQuery<IWorkOrder> = {
      ...this.buildSearchFilter(search ?? '', WorkOrderRepository.SEARCH_FIELDS),
    };
    if (stage && stage !== 'all') {
      filter.stage = stage;
    }
    return this.findPaginated(filter, options);
  }

  /** Count work orders by stage */
  async countByStage(stage: WorkOrderStage): Promise<number> {
    return this.count({ stage });
  }

  /** Sum revenue from work orders completed today */
  async todaysRevenue(): Promise<number> {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const end = new Date();
    end.setHours(23, 59, 59, 999);

    const result = await this.aggregate<{ total: number }>([
      {
        $match: {
          stage: WorkOrderStage.Completed,
          completedAt: { $gte: start, $lte: end },
        },
      },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);
    return result[0]?.total ?? 0;
  }

  /** Find recent completed work orders for dashboard display */
  async findRecentCompleted(limit = 5): Promise<IWorkOrder[]> {
    return this.model
      .find({ stage: WorkOrderStage.Completed })
      .sort({ completedAt: -1 })
      .limit(limit)
      .exec();
  }
}
