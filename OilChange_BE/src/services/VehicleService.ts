/**
 * VehicleService – business logic for vehicle management.
 */
import { VehicleRepository } from '../repositories/VehicleRepository';
import { CustomerRepository } from '../repositories/CustomerRepository';
import { IVehicle } from '../entities/Vehicle';
import { AppError } from '../middleware/AppError';
import { generateId } from '../utils/idGenerator';
import {
  CreateVehicleDTO,
  UpdateVehicleDTO,
  VehicleStatsDTO,
  VehicleFilterQuery,
} from '../types';
import { VehicleStatus } from '../types/enums';
import { PaginatedResult } from '../repositories/BaseRepository';

export class VehicleService {
  constructor(
    private readonly vehicleRepo: VehicleRepository,
    private readonly customerRepo: CustomerRepository,
  ) {}

  /** Registers a new vehicle and increments the owner's vehicle count */
  async create(data: CreateVehicleDTO): Promise<IVehicle> {
    // Resolve the owner customer
    const customer = await this.customerRepo.findById(data.owner);
    if (!customer) throw AppError.notFound('Owner customer not found');

    const vehicleId = await generateId('VEH');
    // Map DTO 'model' field to entity 'modelName' (avoids Mongoose Document.model conflict)
    const { model: modelName, ...rest } = data;
    const vehicle = await this.vehicleRepo.create({
      ...rest,
      modelName,
      vehicleId,
      ownerName: customer.name,
      owner: customer._id,
    } as unknown as Partial<IVehicle>);

    // Increment the customer's vehicle count
    await this.customerRepo.updateById(String(customer._id), {
      $inc: { vehicles: 1 },
    });

    return vehicle;
  }

  /** Retrieves a vehicle by MongoDB _id */
  async getById(id: string): Promise<IVehicle> {
    const vehicle = await this.vehicleRepo.findById(id);
    if (!vehicle) throw AppError.notFound('Vehicle not found');
    return vehicle;
  }

  /** Lists vehicles with filtering and pagination */
  async list(query: VehicleFilterQuery): Promise<PaginatedResult<IVehicle>> {
    return this.vehicleRepo.findFiltered(query.search, query.status, {
      page: query.page,
      limit: query.limit,
    });
  }

  /** Updates vehicle details */
  async update(id: string, data: UpdateVehicleDTO): Promise<IVehicle> {
    // Map DTO 'model' to entity 'modelName' if present
    const { model: modelName, ...rest } = data;
    const updateData = modelName ? { ...rest, modelName } : rest;
    const updated = await this.vehicleRepo.updateById(id, updateData as Record<string, unknown>);
    if (!updated) throw AppError.notFound('Vehicle not found');
    return updated;
  }

  /** Deletes a vehicle and decrements the owner's vehicle count */
  async delete(id: string): Promise<void> {
    const vehicle = await this.vehicleRepo.findById(id);
    if (!vehicle) throw AppError.notFound('Vehicle not found');

    await this.vehicleRepo.deleteById(id);
    await this.customerRepo.updateById(String(vehicle.owner), {
      $inc: { vehicles: -1 },
    });
  }

  /** Computes aggregate vehicle statistics */
  async getStats(): Promise<VehicleStatsDTO> {
    const [registeredVehicles, dueForService, overdue] = await Promise.all([
      this.vehicleRepo.count(),
      this.vehicleRepo.countByStatus(VehicleStatus.DueSoon),
      this.vehicleRepo.countByStatus(VehicleStatus.Overdue),
    ]);

    return {
      registeredVehicles,
      serviceUpToDate: registeredVehicles - dueForService - overdue,
      dueForService,
      overdue,
    };
  }
}
