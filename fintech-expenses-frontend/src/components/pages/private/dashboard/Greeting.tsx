import { PeriodSelect } from '@/components/pages/private/dashboard/PeriodSelect';
import { useAuthContext } from '@/contexts/AuthContext';
import { getGreeting } from '@/lib/date';

export function Greeting() {
  const { date, text } = getGreeting();
  const { user } = useAuthContext();
  const firstName = user?.name.trim().split(/\s+/)[0];

  return (
    <div className="flex rise flex-col gap-4.5">
      <div className="flex flex-col gap-1.5">
        <p className="eyebrow leading-3.25 max-md:text-[10px]">{date}</p>
        <h1 className="font-heading text-4xl leading-[1.3] tracking-[-0.5px] italic md:text-[44px]">
          {text}, {firstName}.
        </h1>
      </div>
      <PeriodSelect className="md:hidden" />
    </div>
  );
}
