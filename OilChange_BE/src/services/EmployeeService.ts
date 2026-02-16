/**
 * EmployeeService – manages employee records and performance metrics.
 */
import { EmployeeRepository } from '../repositories/EmployeeRepository';
import { IEmployee } from '../entities/Employee';
import { AppError } from '../middleware/AppError';
import { generateId } from '../utils/idGenerator';
import { CreateEmployeeDTO, UpdateEmployeeDTO, EmployeeStatsDTO } from '../types';
import { PaginatedResult } from '../repositories/BaseRepository';

export class EmployeeService {
  constructor(private readonly employeeRepo: EmployeeRepository) {}

  /** Creates a new employee with auto-generated ID */
  async create(data: CreateEmployeeDTO): Promise<IEmployee> {
    const employeeId = await generateId('EMP');
    return this.employeeRepo.create({ ...data, employeeId });
  }

  /** Retrieves an employee by MongoDB _id */
  async getById(id: string): Promise<IEmployee> {
    const emp = await this.employeeRepo.findById(id);
    if (!emp) throw AppError.notFound('Employee not found');
    return emp;
  }

  /** Lists all employees (typically a small dataset, no pagination needed) */
  async list(search?: string): Promise<PaginatedResult<IEmployee>> {
    return this.employeeRepo.findPaginated(
      search ? this.buildSearchFilter(search) : {},
      { limit: 100 },
    );
  }

  /** Updates employee details */
  async update(id: string, data: UpdateEmployeeDTO): Promise<IEmployee> {
    const updated = await this.employeeRepo.updateById(id, data);
    if (!updated) throw AppError.notFound('Employee not found');
    return updated;
  }

  /** Deletes an employee record */
  async delete(id: string): Promise<void> {
    const deleted = await this.employeeRepo.deleteById(id);
    if (!deleted) throw AppError.notFound('Employee not found');
  }

  /** Computes aggregate employee statistics */
  async getStats(): Promise<EmployeeStatsDTO> {
    const [totalStaff, activeTechnicians, avgRating, servicesThisMonth] = await Promise.all([
      this.employeeRepo.count(),
      this.employeeRepo.countActiveTechnicians(),
      this.employeeRepo.averageRating(),
      this.employeeRepo.totalServicesThisMonth(),
    ]);

    return { totalStaff, activeTechnicians, avgRating, servicesThisMonth };
  }

  /** Builds a regex search filter for employee name and role */
  private buildSearchFilter(search: string): Record<string, unknown> {
    const regex = new RegExp(search.trim(), 'i');
    return { $or: [{ name: regex }, { role: regex }, { employeeId: regex }] };
  }
}
