import { Button } from '@/components/ui/button';
import type { PaginationMeta } from '@/interfaces/api';

interface PaginationProps {
  meta: PaginationMeta;
  onPageChange: (page: number) => void;
}

export function Pagination({ meta, onPageChange }: PaginationProps) {
  const { page, limit, total, totalPages } = meta;
  if (total === 0) return null;

  const first = (page - 1) * limit + 1;
  const last = Math.min(page * limit, total);

  return (
    <nav
      aria-label="Paginação"
      className="flex flex-wrap items-center justify-center gap-3 border-t sm:justify-between py-3 text-[13px]"
    >
      <p className="text-muted-foreground max-sm:hidden">
        Mostrando {first}–{last} de {total}
      </p>
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          ← Anterior
        </Button>
        <span className="font-medium">
          <span className="max-sm:sr-only">Página </span>
          {page} de {totalPages}
        </span>
        <Button
          variant="outline"
          size="sm"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          Próxima →
        </Button>
      </div>
    </nav>
  );
}
