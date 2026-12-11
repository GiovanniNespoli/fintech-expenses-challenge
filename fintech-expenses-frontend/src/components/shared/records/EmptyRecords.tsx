import { Button } from '@/components/ui/button';

interface EmptyRecordsProps {
  title: string;
  description: string;
  actionLabel: string;
  onAction: () => void;
}

export function EmptyRecords({
  title,
  description,
  actionLabel,
  onAction,
}: EmptyRecordsProps) {
  return (
    <div className="flex rise flex-col items-center gap-3 py-14 text-center">
      <p className="font-heading text-2xl italic">{title}</p>
      <p className="text-[13px] text-muted-foreground">{description}</p>
      <Button variant="outline" size="sm" onClick={onAction}>
        {actionLabel}
      </Button>
    </div>
  );
}
