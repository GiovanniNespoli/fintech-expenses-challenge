import { isAxiosError } from 'axios';
import type { ApiError, ErrorCode } from '@/interfaces/api';

export type ErrorMessages = Partial<Record<ErrorCode, string>>;

const CONNECTION_ERROR = 'Não foi possível conectar. Tente de novo.';

const MESSAGES: Record<ErrorCode, string> = {
  BAD_REQUEST: 'Confira os dados e tente de novo.',
  VALIDATION_ERROR: 'Confira os dados e tente de novo.',
  UNAUTHORIZED: 'Sua sessão expirou. Entre de novo.',
  FORBIDDEN: 'Você não tem permissão para fazer isso.',
  NOT_FOUND: 'Este item não existe mais.',
  CONFLICT: 'Esta ação entra em conflito com um dado já cadastrado.',
  TOO_MANY_REQUESTS: 'Muitas tentativas. Espere um pouco e tente de novo.',
  INTERNAL_ERROR: CONNECTION_ERROR,
};

export function getApiError(error: unknown): ApiError | undefined {
  if (!isAxiosError<ApiError | undefined>(error)) return undefined;

  const body = error.response?.data;
  return body?.code ? body : undefined;
}

export function isClientError(error: unknown) {
  const status = getApiError(error)?.statusCode;
  return status !== undefined && status < 500;
}

export function getErrorMessage(error: unknown, overrides: ErrorMessages = {}) {
  const apiError = getApiError(error);
  if (!apiError) return CONNECTION_ERROR;

  const { code, message } = apiError;
  return overrides[code] ?? MESSAGES[code] ?? message;
}
