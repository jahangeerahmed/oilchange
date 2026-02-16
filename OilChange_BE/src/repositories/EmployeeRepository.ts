import { BaseRepository } from './BaseRepository';
import { Employee, IEmployee } from '../entities/Employee';
import { EmployeeStatus, EmployeeRole } from '../types/enums';

export class EmployeeRepository extends BaseRepository<IEmployee> {
  constructor() {
    super(Employee);
  }

  /** Find by human-readable employeeId */
  async findByEmployeeId(employeeId: string): Promise<IEmployee | null> {
    return this.findOne({ employeeId });
  }

  /** Count active technicians (any role containing "Technician") */
  async countActiveTechnicians(): Promise<number> {
    return this.count({
      status: EmployeeStatus.Active,
      role: {
        $in: [
          EmployeeRole.Technician,
          EmployeeRole.SeniorTechnician,
          EmployeeRole.LeadTechnician,
          EmployeeRole.ApprenticeTechnician,
        ],
      },
    });
  }

  /** Calculate average rating across all active employees */
  async averageRating(): Promise<number> {
    const result = await this.aggregate<{ avg: number }>([
      { $match: { status: EmployeeStatus.Active, rating: { $gt: 0 } } },
      { $group: { _id: null, avg: { $avg: '$rating' } } },
    ]);
    return Math.round((result[0]?.avg ?? 0) * 10) / 10;
  }

  /** Sum of services performed this month across all employees */
  async totalServicesThisMonth(): Promise<number> {
    const result = await this.aggregate<{ total: number }>([
      { $group: { _id: null, total: { $sum: '$servicesThisMonth' } } },
    ]);
    return result[0]?.total ?? 0;
  }
}
