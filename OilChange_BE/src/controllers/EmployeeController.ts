/**
 * EmployeeController – CRUD endpoints for employee management.
 */
import { Request, Response } from 'express';
import { EmployeeService } from '../services/EmployeeService';

export class EmployeeController {
  constructor(private readonly employeeService: EmployeeService) {}

  /** POST /api/employees */
  create = async (req: Request, res: Response): Promise<void> => {
    const employee = await this.employeeService.create(req.body);
    res.status(201).json({ success: true, data: employee });
  };

  /** GET /api/employees */
  list = async (req: Request, res: Response): Promise<void> => {
    const result = await this.employeeService.list(req.query.search as string);
    res.json({ success: true, ...result });
  };

  /** GET /api/employees/stats */
  getStats = async (_req: Request, res: Response): Promise<void> => {
    const stats = await this.employeeService.getStats();
    res.json({ success: true, data: stats });
  };

  /** GET /api/employees/:id */
  getById = async (req: Request, res: Response): Promise<void> => {
    const employee = await this.employeeService.getById(String(req.params.id));
    res.json({ success: true, data: employee });
  };

  /** PUT /api/employees/:id */
  update = async (req: Request, res: Response): Promise<void> => {
    const employee = await this.employeeService.update(String(req.params.id), req.body);
    res.json({ success: true, data: employee });
  };

  /** DELETE /api/employees/:id */
  delete = async (req: Request, res: Response): Promise<void> => {
    await this.employeeService.delete(String(req.params.id));
    res.json({ success: true, message: 'Employee removed' });
  };
}
