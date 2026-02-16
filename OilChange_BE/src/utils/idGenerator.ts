/**
 * Utility functions for generating sequential, human-readable IDs.
 * Each entity type has its own prefix and counter track.
 */
import mongoose from 'mongoose';

/** Schema used to persist the last-used counter per prefix */
const counterSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  seq: { type: Number, default: 0 },
});

const Counter = mongoose.model('Counter', counterSchema);

/**
 * Atomically increments and returns the next sequential ID for a given prefix.
 * E.g., prefix "CUS" → "CUS-001", "CUS-002", etc.
 */
export async function generateId(prefix: string, padLength = 3): Promise<string> {
  const counter = await Counter.findByIdAndUpdate(
    prefix,
    { $inc: { seq: 1 } },
    { new: true, upsert: true },
  );
  const seq = counter.seq.toString().padStart(padLength, '0');
  return `${prefix}-${seq}`;
}

/**
 * Generates a year-prefixed ID for entities like work orders and invoices.
 * E.g., prefix "WO", year 2026 → "WO-2026-001"
 */
export async function generateYearlyId(prefix: string, padLength = 3): Promise<string> {
  const year = new Date().getFullYear();
  const key = `${prefix}-${year}`;
  const counter = await Counter.findByIdAndUpdate(
    key,
    { $inc: { seq: 1 } },
    { new: true, upsert: true },
  );
  const seq = counter.seq.toString().padStart(padLength, '0');
  return `${key}-${seq}`;
}
