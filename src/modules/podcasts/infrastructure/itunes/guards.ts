import { UnexpectedResponseError } from './UnexpectedResponseError';

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** `path` names where the value came from so errors say which field is wrong. */
export function expectRecord(value: unknown, path: string): UnknownRecord {
  if (!isRecord(value)) {
    throw new UnexpectedResponseError(`${path} must be an object`);
  }
  return value;
}

export function expectArray(value: unknown, path: string): unknown[] {
  if (!Array.isArray(value)) {
    throw new UnexpectedResponseError(`${path} must be an array`);
  }
  return value as unknown[];
}

export function expectString(record: UnknownRecord, key: string, path: string): string {
  const value = record[key];
  if (typeof value !== 'string') {
    throw new UnexpectedResponseError(`${path}.${key} must be a string`);
  }
  return value;
}

/** Ids arrive as numbers or strings depending on the endpoint; the domain uses strings. */
export function expectId(record: UnknownRecord, key: string, path: string): string {
  const value = record[key];
  if ((typeof value !== 'number' && typeof value !== 'string') || value === '') {
    throw new UnexpectedResponseError(`${path}.${key} must be a number or a string`);
  }
  return String(value);
}

export function optionalString(record: UnknownRecord, key: string): string | null {
  const value = record[key];
  return typeof value === 'string' ? value : null;
}

export function optionalNumber(record: UnknownRecord, key: string): number | null {
  const value = record[key];
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}
