/**
 * AuthService – handles user registration, login, and JWT token generation.
 * Principle: Single Responsibility – only authentication concerns.
 */
import jwt from 'jsonwebtoken';
import { env } from '../config/environment';
import { UserRepository } from '../repositories/UserRepository';
import { AppError } from '../middleware/AppError';
import { AuthResponse, JwtPayload, LoginRequest, RegisterRequest } from '../types';

export class AuthService {
  constructor(private readonly userRepo: UserRepository) {}

  /** Registers a new user after checking for duplicate usernames */
  async register(data: RegisterRequest): Promise<AuthResponse> {
    const existing = await this.userRepo.findByUsername(data.username);
    if (existing) {
      throw AppError.conflict('Username already exists');
    }

    const user = await this.userRepo.create({
      username: data.username.toLowerCase(),
      password: data.password,
      fullName: data.fullName,
      role: data.role,
    });

    const token = this.generateToken(user);
    return {
      success: true,
      token,
      user: this.buildPayload(user),
      message: 'Registration successful',
    };
  }

  /** Authenticates a user by username/password and returns a JWT token */
  async login(data: LoginRequest): Promise<AuthResponse> {
    const user = await this.userRepo.findByUsername(data.username);
    if (!user) {
      throw AppError.unauthorized('Invalid credentials');
    }

    const isMatch = await user.comparePassword(data.password);
    if (!isMatch) {
      throw AppError.unauthorized('Invalid credentials');
    }

    const token = this.generateToken(user);
    return {
      success: true,
      token,
      user: this.buildPayload(user),
    };
  }

  /** Returns the current user's profile from their JWT payload */
  async getCurrentUser(userId: string): Promise<JwtPayload | null> {
    const user = await this.userRepo.findById(userId);
    if (!user) return null;
    return this.buildPayload(user);
  }

  /** Creates a signed JWT containing the user's essential info */
  private generateToken(user: { _id: unknown; username: string; fullName: string; role: string }): string {
    const payload: JwtPayload = this.buildPayload(user);
    return jwt.sign(payload, env.jwtSecret, { expiresIn: env.jwtExpiresIn } as jwt.SignOptions);
  }

  /** Extracts the safe-to-expose user fields for token payload */
  private buildPayload(user: { _id: unknown; username: string; fullName: string; role: string }): JwtPayload {
    return {
      id: String(user._id),
      username: user.username,
      fullName: user.fullName,
      role: user.role as JwtPayload['role'],
    };
  }
}
