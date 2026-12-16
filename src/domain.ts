export const UPDATE_STATUSES = ['ok', 'changed', 'warning', 'error'] as const;
export type UpdateStatus = (typeof UPDATE_STATUSES)[number];

export const PROJECT_TYPES = ['generic', 'version', 'content', 'status'] as const;
export type ProjectType = (typeof PROJECT_TYPES)[number];

export const TOKEN_SCOPES = ['read', 'write', 'admin'] as const;
export type TokenScope = (typeof TOKEN_SCOPES)[number];

export function isUpdateStatus(value: unknown): value is UpdateStatus {
  return typeof value === 'string' && (UPDATE_STATUSES as readonly string[]).includes(value);
}

export function isProjectType(value: unknown): value is ProjectType {
  return typeof value === 'string' && (PROJECT_TYPES as readonly string[]).includes(value);
}

export function isTokenScope(value: unknown): value is TokenScope {
  return typeof value === 'string' && (TOKEN_SCOPES as readonly string[]).includes(value);
}
