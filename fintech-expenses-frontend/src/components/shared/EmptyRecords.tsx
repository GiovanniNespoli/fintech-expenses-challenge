import { Button } from '@/components/ui/button';

interface EmptyRecordsProps {
  title: string;
  onClear: () => void;
}

export function EmptyRecords({ title, onClear }: EmptyRecordsProps) {
  return (
    <div className="flex rise flex-col items-center gap-3 py-14 text-center">
      <p className="font-heading text-2xl italic">{title}</p>
      <p className="text-[13px] text-muted-foreground">
        Tente outro termo ou limpe os filtros.
      </p>
      <Button variant="outline" size="sm" onClick={onClear}>
        Limpar filtros
      </Button>
    </div>
  );
}
