import {
  type ArgumentsHost,
  Catch,
  type ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { STATUS_CODES } from 'node:http';
import { ErrorCode } from './error-codes.js';

export interface ErrorResponseBody {
  statusCode: number;
  /** Nome padrão do status HTTP, ex.: "Not Found". */
  error: string;
  /** Código estável que o frontend usa para decidir a reação. */
  code: string;
  message: string;
  details: unknown;
  path: string;
  timestamp: string;
}

const CODE_BY_STATUS: Partial<Record<number, ErrorCode>> = {
  [HttpStatus.BAD_REQUEST]: ErrorCode.BAD_REQUEST,
  [HttpStatus.UNAUTHORIZED]: ErrorCode.UNAUTHORIZED,
  [HttpStatus.FORBIDDEN]: ErrorCode.FORBIDDEN,
  [HttpStatus.NOT_FOUND]: ErrorCode.NOT_FOUND,
  [HttpStatus.CONFLICT]: ErrorCode.CONFLICT,
  [HttpStatus.TOO_MANY_REQUESTS]: ErrorCode.TOO_MANY_REQUESTS,
};

// O que varia por tipo de erro; error, path e timestamp são preenchidos no catch.
type ErrorBody = Omit<ErrorResponseBody, 'error' | 'path' | 'timestamp'>;

const VALIDATION_ERROR_MESSAGE = 'Validation failed';

const INTERNAL_ERROR_BODY: ErrorBody = {
  statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
  code: ErrorCode.INTERNAL_ERROR,
  message: 'Internal server error',
  details: null,
};

function codeFromStatus(status: number): ErrorCode {
  const code = CODE_BY_STATUS[status];
  if (code) return code;
  return status >= 500 ? ErrorCode.INTERNAL_ERROR : ErrorCode.BAD_REQUEST;
}

function fromHttpException(exception: HttpException): ErrorBody {
  const statusCode = exception.getStatus();
  const raw = exception.getResponse();
  const rawMessage =
    typeof raw === 'string'
      ? raw
      : ((raw as { message?: unknown }).message ?? exception.message);

  // Mensagem em array = um erro por campo, vindo do pipe de validação.
  if (Array.isArray(rawMessage)) {
    return {
      statusCode,
      code: exception.errorCode ?? ErrorCode.VALIDATION_ERROR,
      message: VALIDATION_ERROR_MESSAGE,
      details: rawMessage,
    };
  }

  return {
    statusCode,
    code: exception.errorCode ?? codeFromStatus(statusCode),
    message: typeof rawMessage === 'string' ? rawMessage : exception.message,
    details: null,
  };
}

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  private logUnhandled(exception: unknown, request: Request): void {
    this.logger.error(
      `Unhandled exception on ${request.method} ${request.originalUrl}`,
      exception instanceof Error ? exception.stack : String(exception),
    );
  }

  catch(exception: unknown, host: ArgumentsHost): void {
    const http = host.switchToHttp();
    const request = http.getRequest<Request>();
    const response = http.getResponse<Response>();

    let body: ErrorBody;
    if (exception instanceof HttpException) {
      body = fromHttpException(exception);
    } else {
      this.logUnhandled(exception, request);
      body = INTERNAL_ERROR_BODY;
    }

    const payload: ErrorResponseBody = {
      statusCode: body.statusCode,
      error: STATUS_CODES[body.statusCode] ?? 'Error',
      code: body.code,
      message: body.message,
      details: body.details,
      path: request.originalUrl,
      timestamp: new Date().toISOString(),
    };

    response.status(payload.statusCode).json(payload);
  }
}
