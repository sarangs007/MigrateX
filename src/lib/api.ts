export interface User {
  id: string;
  name: string;
  email: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export type MigrationStatus = 'success' | 'partial' | 'failed';

export interface MigrationStatusMeta {
  label: string;
  badgeClass: string;
  needsReview: boolean;
}

export function getMigrationStatusMeta(
  status: MigrationStatus,
  warningsCount = 0,
): MigrationStatusMeta {
  if (status === 'failed') {
    return {
      label: 'Failed',
      badgeClass: 'border-red-400/40 bg-red-950/40 text-red-200',
      needsReview: true,
    };
  }
  if (status === 'partial' || warningsCount > 0) {
    return {
      label: 'Partial — Manual review required',
      badgeClass: 'border-amber-400/40 bg-amber-950/35 text-amber-200',
      needsReview: true,
    };
  }
  return {
    label: 'Success',
    badgeClass: 'border-[#62F5B1]/40 bg-[#62F5B1]/10 text-[#62F5B1]',
    needsReview: false,
  };
}

export interface MigrationRecord {
  id: string;
  fileName: string;
  sourceCode: string;
  convertedCode: string;
  mappingsUsed: string[];
  warnings: string[];
  status: MigrationStatus;
  createdAt: string;
}

export interface MigrationSummary {
  id: string;
  fileName: string;
  status: MigrationStatus;
  createdAt: string;
  mappingsCount: number;
  warningsCount: number;
}

export interface CreateMigrationResponse {
  message: string;
  migration: MigrationRecord;
}

export interface MigrationHistoryResponse {
  migrations: MigrationSummary[];
}

export const TOKEN_STORAGE_KEY = 'migratex_token';
export const MAX_MIGRATION_SOURCE_CHARS = 50_000;

export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

function getDefaultErrorMessage(status: number): string {
  if (status === 400) return 'The migration request was invalid. Check your filename and source code.';
  if (status === 401) return 'Your session is missing or has expired. Please log in again.';
  if (status === 404) return 'The requested migration record could not be found.';
  if (status === 413) return 'The source file is too large for migration (maximum 50,000 characters).';
  if (status >= 500) return 'A server error occurred while processing the request. Please try again.';
  return 'The request could not be completed.';
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(path, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...init?.headers,
      },
    });
  } catch {
    throw new Error('Unable to connect to the server. Make sure the backend API is running and try again.');
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new ApiError(
      response.ok
        ? 'The server returned an invalid response.'
        : getDefaultErrorMessage(response.status),
      response.status,
    );
  }

  if (!response.ok) {
    const serverMessage =
      typeof payload === 'object' &&
      payload !== null &&
      'error' in payload &&
      typeof payload.error === 'string'
        ? payload.error
        : typeof payload === 'object' &&
            payload !== null &&
            'message' in payload &&
            typeof payload.message === 'string'
          ? payload.message
          : '';
    throw new ApiError(serverMessage || getDefaultErrorMessage(response.status), response.status);
  }

  return payload as T;
}

function isValidMigrationRecord(value: unknown): value is MigrationRecord {
  if (typeof value !== 'object' || value === null) return false;
  const record = value as Partial<MigrationRecord>;
  return (
    typeof record.id === 'string' &&
    record.id.length > 0 &&
    typeof record.fileName === 'string' &&
    typeof record.sourceCode === 'string' &&
    typeof record.convertedCode === 'string' &&
    record.convertedCode.trim().length > 0 &&
    Array.isArray(record.mappingsUsed) &&
    Array.isArray(record.warnings) &&
    (record.status === 'success' || record.status === 'partial' || record.status === 'failed') &&
    typeof record.createdAt === 'string'
  );
}

export function getStoredToken(): string | null {
  return sessionStorage.getItem(TOKEN_STORAGE_KEY);
}

export function authenticate(
  mode: 'login' | 'register',
  values: { name?: string; email: string; password: string },
): Promise<AuthResponse> {
  return request<AuthResponse>(`/api/auth/${mode}`, {
    method: 'POST',
    body: JSON.stringify(values),
  });
}

export async function getCurrentUser(token: string): Promise<User> {
  const result = await request<{ user: User }>('/api/auth/me', {
    headers: { Authorization: `Bearer ${token}` },
  });
  return result.user;
}

export async function createMigration(
  token: string,
  values: { fileName: string; sourceCode: string },
): Promise<CreateMigrationResponse> {
  const result = await request<Partial<CreateMigrationResponse>>('/api/migrations', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify(values),
  });

  if (!isValidMigrationRecord(result.migration)) {
    throw new Error('The server returned an empty or invalid migration response.');
  }

  return {
    message: typeof result.message === 'string' ? result.message : 'Migration completed and saved.',
    migration: result.migration,
  };
}

export async function getMigrationHistory(token: string): Promise<MigrationSummary[]> {
  const result = await request<Partial<MigrationHistoryResponse>>('/api/migrations', {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!Array.isArray(result.migrations)) {
    throw new Error('The server returned an invalid migration history response.');
  }

  return result.migrations;
}

export async function getMigrationById(token: string, id: string): Promise<MigrationRecord> {
  const result = await request<{ migration?: unknown }>(`/api/migrations/${encodeURIComponent(id)}`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!isValidMigrationRecord(result.migration)) {
    throw new Error('The server returned an invalid migration record.');
  }

  return result.migration;
}
