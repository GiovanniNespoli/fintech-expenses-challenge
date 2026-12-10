import {
  type ArgumentsHost,
  BadRequestException,
  ForbiddenException,
  HttpException,
  Logger,
  NotFoundException,
  PayloadTooLargeException,
  ServiceUnavailableException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { ErrorCode } from './error-codes.js';
import {
  type ErrorResponseBody,
  HttpExceptionFilter,
} from './http-exception.filter.js';

const NOW = new Date('2026-12-09T14:00:00.000Z');

function createHost(method = 'POST', url = '/expenses') {
  const response = {
    status: vi.fn().mockReturnThis(),
    json: vi.fn().mockReturnThis(),
  };
  const request = { method, originalUrl: url };
  const host = {
    switchToHttp: () => ({
      getRequest: () => request,
      getResponse: () => response,
    }),
  } as unknown as ArgumentsHost;

  return { host, response };
}

describe('HttpExceptionFilter', () => {
  let filter: HttpExceptionFilter;
  let loggerError: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    filter = new HttpExceptionFilter();
    loggerError = vi
      .spyOn(Logger.prototype, 'error')
      .mockImplementation(() => undefined);
    vi.useFakeTimers();
    vi.setSystemTime(NOW);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  function run(exception: unknown) {
    const { host, response } = createHost();
    filter.catch(exception, host);
    const body = response.json.mock.calls[0][0] as ErrorResponseBody;
    return { body, status: response.status.mock.calls[0][0] as number };
  }

  it('uses the errorCode of the exception, over the generic code of its status', () => {
    const { body, status } = run(
      new NotFoundException('Category 7 not found', {
        errorCode: 'CATEGORY_NOT_FOUND',
      }),
    );

    expect(status).toBe(404);
    expect(body).toEqual({
      statusCode: 404,
      error: 'Not Found',
      code: 'CATEGORY_NOT_FOUND',
      message: 'Category 7 not found',
      details: null,
      path: '/expenses',
      timestamp: NOW.toISOString(),
    });
  });

  it('uses the errorCode even for a status without a generic code (422)', () => {
    const { body, status } = run(
      new UnprocessableEntityException('Monthly budget exceeded', {
        errorCode: 'MONTHLY_BUDGET_EXCEEDED',
      }),
    );

    expect(status).toBe(422);
    expect(body.code).toBe('MONTHLY_BUDGET_EXCEEDED');
  });

  it('derives the code from the status when there is no errorCode', () => {
    const { body, status } = run(new ForbiddenException());

    expect(status).toBe(403);
    expect(body.code).toBe(ErrorCode.FORBIDDEN);
    expect(body.message).toBe('Forbidden');
  });

  it('answers a 400 with a string message as BAD_REQUEST, not VALIDATION_ERROR', () => {
    const { body } = run(
      new BadRequestException('Unexpected end of JSON input'),
    );

    expect(body.code).toBe(ErrorCode.BAD_REQUEST);
    expect(body.message).toBe('Unexpected end of JSON input');
    expect(body.details).toBeNull();
  });

  it('answers a message array as VALIDATION_ERROR, with the array in details', () => {
    const errors = [
      'amount must be a positive number',
      'date must be a valid ISO 8601 date string',
    ];
    const { body, status } = run(new BadRequestException(errors));

    expect(status).toBe(400);
    expect(body.code).toBe(ErrorCode.VALIDATION_ERROR);
    expect(body.message).toBe('Validation failed');
    expect(body.details).toEqual(errors);
  });

  it('accepts an HttpException whose response is a plain string', () => {
    const { body, status } = run(new HttpException("I'm a teapot", 418));

    expect(status).toBe(418);
    expect(body.message).toBe("I'm a teapot");
  });

  it('fills error with the standard name of the status, even without a Nest exception class', () => {
    expect(run(new UnprocessableEntityException()).body.error).toBe(
      'Unprocessable Entity',
    );
    expect(run(new HttpException('custom', 418)).body.error).toBe(
      "I'm a Teapot",
    );
  });

  it('falls back to "Error" for a status without a standard name', () => {
    const { body, status } = run(new HttpException('custom', 599));

    expect(status).toBe(599);
    expect(body.error).toBe('Error');
  });

  it('falls back to BAD_REQUEST for an unmapped 4xx', () => {
    const { body, status } = run(new PayloadTooLargeException());

    expect(status).toBe(413);
    expect(body.code).toBe(ErrorCode.BAD_REQUEST);
  });

  it('falls back to INTERNAL_ERROR for an unmapped 5xx', () => {
    const { body, status } = run(new ServiceUnavailableException());

    expect(status).toBe(503);
    expect(body.code).toBe(ErrorCode.INTERNAL_ERROR);
  });

  it('answers an unknown error as a generic 500, without leaking its message', () => {
    const { body, status } = run(
      new Error('relation "expenses" does not exist'),
    );

    expect(status).toBe(500);
    expect(body).toEqual({
      statusCode: 500,
      error: 'Internal Server Error',
      code: ErrorCode.INTERNAL_ERROR,
      message: 'Internal server error',
      details: null,
      path: '/expenses',
      timestamp: NOW.toISOString(),
    });
    expect(JSON.stringify(body)).not.toContain('relation');
  });

  it('logs the unknown error with its stack and the request', () => {
    const error = new Error('db down');
    run(error);

    expect(loggerError).toHaveBeenCalledWith(
      'Unhandled exception on POST /expenses',
      error.stack,
    );
  });

  it('handles a thrown value that is not an Error', () => {
    const { body, status } = run('something broke');

    expect(status).toBe(500);
    expect(body.code).toBe(ErrorCode.INTERNAL_ERROR);
    expect(loggerError).toHaveBeenCalledWith(
      'Unhandled exception on POST /expenses',
      'something broke',
    );
  });

  it('does not log HttpExceptions, which are expected outcomes', () => {
    run(new NotFoundException());

    expect(loggerError).not.toHaveBeenCalled();
  });
});
