/**
 * Environment configuration loader.
 * Validates required environment variables at startup.
 */
import dotenv from 'dotenv';

dotenv.config();

interface EnvironmentConfig {
  nodeEnv: string;
  port: number;
  mongoUri: string;
  jwtSecret: string;
  jwtExpiresIn: string;
  corsOrigin: string;
  taxRate: number;
}

/** Reads an env var or throws if missing and no default is provided */
function getEnvVar(key: string, defaultValue?: string): string {
  const value = process.env[key] ?? defaultValue;
  if (value === undefined) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}

export const env: EnvironmentConfig = {
  nodeEnv: getEnvVar('NODE_ENV', 'development'),
  port: parseInt(getEnvVar('PORT', '3000'), 10),
  mongoUri: getEnvVar('MONGO_URI', 'mongodb://localhost:27017/oilchange'),
  jwtSecret: getEnvVar('JWT_SECRET', 'dev-secret-key'),
  jwtExpiresIn: getEnvVar('JWT_EXPIRES_IN', '24h'),
  corsOrigin: getEnvVar('CORS_ORIGIN', '*'),
  taxRate: parseFloat(getEnvVar('TAX_RATE', '8')),
};
