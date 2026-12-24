import { isAxiosError } from 'axios';

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function unwrapData(payload: unknown): unknown {
  if (isRecord(payload) && 'data' in payload && payload.data !== undefined) {
    return payload.data;
  }
  return payload;
}

export function pickString(
  obj: Record<string, unknown> | null | undefined,
  keys: string[],
  fallback = ''
): string {
  if (!obj) return fallback;
  for (const key of keys) {
    const val = obj[key];
    if (typeof val === 'string') {
      const trimmed = val.trim();
      if (trimmed !== '') return trimmed;
    } else if (typeof val === 'number' && Number.isFinite(val)) {
      return String(val);
    }
  }
  return fallback;
}

export function pickNumber(
  obj: Record<string, unknown> | null | undefined,
  keys: string[],
  fallback = 0
): number {
  if (!obj) return fallback;
  for (const key of keys) {
    const val = obj[key];
    if (typeof val === 'number' && Number.isFinite(val)) {
      return val;
    }
    if (typeof val === 'string' && val.trim() !== '') {
      const parsed = Number(val);
      if (Number.isFinite(parsed)) return parsed;
    }
  }
  return fallback;
}

export function pickOptionalNumber(
  obj: Record<string, unknown> | null | undefined,
  keys: string[]
): number | null {
  if (!obj) return null;
  for (const key of keys) {
    const val = obj[key];
    if (typeof val === 'number' && Number.isFinite(val)) {
      return val;
    }
    if (typeof val === 'string' && val.trim() !== '') {
      const parsed = Number(val);
      if (Number.isFinite(parsed)) return parsed;
    }
  }
  return null;
}

export function pickBoolean(
  obj: Record<string, unknown> | null | undefined,
  keys: string[]
): boolean | null {
  if (!obj) return null;
  for (const key of keys) {
    const val = obj[key];
    if (typeof val === 'boolean') return val;
    if (val === 'true') return true;
    if (val === 'false') return false;
  }
  return null;
}

export function formatPersonName(
  person: Record<string, unknown> | null | undefined,
  fallback = 'Unknown'
): string {
  if (!person) return fallback;
  const direct = pickString(person, [
    'name',
    'fullName',
    'studentName',
    'assigneeName',
  ]);
  if (direct) return direct;

  const first = pickString(person, ['firstName']);
  const last = pickString(person, ['lastName']);
  const combined = [first, last].filter(Boolean).join(' ').trim();
  if (combined) return combined;

  return pickString(person, ['username', 'email'], fallback);
}

export function cleanParams<T extends object>(
  params?: T
): Record<string, string | number> {
  const result: Record<string, string | number> = {};
  if (!params) return result;
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === '' || value === 'all') {
      continue;
    }
    if (typeof value === 'string' || typeof value === 'number') {
      result[key] = value;
    }
  }
  return result;
}

export function getApiErrorMessage(err: unknown, fallback: string): string {
  if (isAxiosError<{ message?: string; error?: string }>(err)) {
    return (
      err.response?.data?.message ||
      err.response?.data?.error ||
      err.message ||
      fallback
    );
  }
  return err instanceof Error ? err.message : fallback;
}

export function formatIsoDateParam(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getDateRangeParams(days: number): {
  fromDate: string;
  toDate: string;
} {
  const end = new Date();
  const start = new Date();
  start.setDate(end.getDate() - Math.max(0, days - 1));
  return {
    fromDate: formatIsoDateParam(start),
    toDate: formatIsoDateParam(end),
  };
}

