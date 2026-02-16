/**
 * AuthController – handles login, registration, and current-user endpoints.
 */
import { Request, Response } from 'express';
import { AuthService } from '../services/AuthService';
import { AuthenticatedRequest } from '../types';

export class AuthController {
  constructor(private readonly authService: AuthService) {}

  /** POST /api/auth/register */
  register = async (req: Request, res: Response): Promise<void> => {
    const result = await this.authService.register(req.body);
    res.status(201).json(result);
  };

  /** POST /api/auth/login */
  login = async (req: Request, res: Response): Promise<void> => {
    const result = await this.authService.login(req.body);
    res.json(result);
  };

  /** GET /api/auth/me – requires authentication */
  getCurrentUser = async (req: Request, res: Response): Promise<void> => {
    const authReq = req as AuthenticatedRequest;
    const user = await this.authService.getCurrentUser(authReq.user!.id);
    res.json({ success: true, user });
  };

  /** POST /api/auth/logout */
  logout = async (_req: Request, res: Response): Promise<void> => {
    // Stateless JWT – logout is handled client-side by discarding the token
    res.json({ success: true, message: 'Logged out successfully' });
  };
}
