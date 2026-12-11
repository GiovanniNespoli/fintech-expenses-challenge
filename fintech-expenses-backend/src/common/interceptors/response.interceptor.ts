import {
  Injectable,
  type CallHandler,
  type ExecutionContext,
  type NestInterceptor,
} from '@nestjs/common';
import { map, type Observable } from 'rxjs';
import { Paginated } from '../pagination/paginated.js';

@Injectable()
export class ResponseInterceptor implements NestInterceptor<unknown, unknown> {
  intercept(
    _context: ExecutionContext,
    next: CallHandler<unknown>,
  ): Observable<unknown> {
    return next
      .handle()
      .pipe(
        map((body) =>
          body === undefined || body instanceof Paginated
            ? body
            : { data: body },
        ),
      );
  }
}
