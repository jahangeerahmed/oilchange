import { FilterQuery } from 'mongoose';
import { BaseRepository, PaginatedResult, PaginationOptions } from './BaseRepository';
import { Vehicle, IVehicle } from '../entities/Vehicle';
import { VehicleStatus } from '../types/enums';

export class VehicleRepository extends BaseRepository<IVehicle> {
  private static readonly SEARCH_FIELDS = ['make', 'modelName', 'plate', 'vin', 'ownerName', 'vehicleId'];

  constructor() {
    super(Vehicle);
  }

  /** Paginated list with search and status filter */
  async findFiltered(
    search?: string,
    status?: VehicleStatus | 'all',
    options?: PaginationOptions,
  ): Promise<PaginatedResult<IVehicle>> {
    const filter: FilterQuery<IVehicle> = {
      ...this.buildSearchFilter(search ?? '', VehicleRepository.SEARCH_FIELDS),
    };
    if (status && status !== 'all') {
      filter.status = status;
    }
    return this.findPaginated(filter, options);
  }

  /** Find by human-readable vehicleId */
  async findByVehicleId(vehicleId: string): Promise<IVehicle | null> {
    return this.findOne({ vehicleId });
  }

  /** Count vehicles by status */
  async countByStatus(status: VehicleStatus): Promise<number> {
    return this.count({ status });
  }

  /** Count all vehicles owned by a specific customer */
  async countByOwner(ownerId: string): Promise<number> {
    return this.count({ owner: ownerId as unknown as IVehicle['owner'] });
  }
}
