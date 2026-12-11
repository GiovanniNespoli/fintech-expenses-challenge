import {
  Injectable,
  type CallHandler,
  type ExecutionContext,
  type NestInterceptor,
} from '@nestjs/common';
import { map, type Observable } from 'rxjs';
import { Paginated } from '../pagination/paginated.js';

/**
 * Padroniza as respostas de sucesso em `{ data, meta? }`.
 * - `Paginated` já carrega `data` e `meta`: passa sem envelope duplo.
 * - `undefined` (ex.: 204) passa direto, para a resposta sair sem corpo.
 * Os erros não passam por aqui: seguem para o `HttpExceptionFilter`.
 */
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
