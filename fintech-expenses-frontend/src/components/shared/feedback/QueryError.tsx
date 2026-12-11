import { Button } from '@/components/ui/button';

interface QueryErrorProps {
  message?: string;
  onRetry: () => void;
}

export function QueryError({
  message = 'Não foi possível carregar.',
  onRetry,
}: QueryErrorProps) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center gap-3 py-10 text-center"
    >
      <p className="text-sm text-muted-foreground">{message}</p>
      <Button variant="outline" size="sm" onClick={onRetry}>
        Tentar de novo
      </Button>
    </div>
  );
}
