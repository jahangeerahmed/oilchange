/**
 * Application-wide constants.
 */

/** Fixed tax rate applied to invoices (as a decimal) */
export const TAX_RATE_DECIMAL = 0.08;

/** Default pagination settings */
export const DEFAULT_PAGE = 1;
export const DEFAULT_LIMIT = 20;

/** Service bay names */
export const SERVICE_BAYS = ['Bay 1', 'Bay 2', 'Bay 3', 'Bay 4'] as const;

/** Canonical service types with their default prices and durations */
export const DEFAULT_SERVICES = [
  { name: 'Conventional Oil Change', price: 49.99, duration: '25 min', category: 'Basic' },
  { name: 'Full Synthetic Oil Change', price: 79.99, duration: '30 min', category: 'Premium' },
  { name: 'High Mileage Oil Change', price: 89.99, duration: '35 min', category: 'Premium' },
  { name: 'European Synthetic Oil Change', price: 119.99, duration: '45 min', category: 'Specialty' },
  { name: 'Diesel Oil Change', price: 109.99, duration: '40 min', category: 'Specialty' },
  { name: 'EV Fluid Service', price: 149.99, duration: '40 min', category: 'EV' },
] as const;
