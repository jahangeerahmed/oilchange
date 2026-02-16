/**
 * Request body validation middleware.
 * Validates that required fields are present in the request body.
 */
import { Request, Response, NextFunction } from 'express';
import { AppError } from './AppError';

/**
 * Creates middleware that validates required fields exist in req.body.
 * Returns 400 with a descriptive message if any field is missing.
 */
export function validateRequired(...fields: string[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const missing = fields.filter((field) => {
      const value = req.body[field];
      return value === undefined || value === null || value === '';
    });

    if (missing.length > 0) {
      throw AppError.badRequest(`Missing required fields: ${missing.join(', ')}`);
    }
    next();
  };
}
