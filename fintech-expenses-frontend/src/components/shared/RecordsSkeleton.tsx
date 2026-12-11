import { Skeleton } from '@/components/ui/skeleton';

export function RecordsSkeleton() {
  return (
    <div aria-busy className="flex flex-col gap-2 py-2">
      {Array.from({ length: 5 }, (_, index) => (
        <Skeleton key={index} className="h-11" />
      ))}
    </div>
  );
}
