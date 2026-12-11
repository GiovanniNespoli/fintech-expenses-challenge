import { Link } from 'react-router';
import type { AuthMode } from '@/hooks/ui/useAuthStage';

const TABS = [
  { id: 'login', to: '/login', label: 'Entrar' },
  { id: 'register', to: '/cadastro', label: 'Criar conta' },
] as const;

export function AuthTabs({ mode }: { mode: AuthMode }) {
  return (
    <nav
      aria-label="Acesso"
      className="flex h-9.75 w-full shrink-0 border border-foreground bg-card"
    >
      {TABS.map(({ id, to, label }) => (
        <Link
          key={id}
          to={to}
          replace
          aria-current={id === mode ? 'page' : undefined}
          className="flex flex-1 items-center justify-center text-sm font-medium transition-colors focus-ring hover:bg-muted focus-visible:z-10 aria-[current=page]:bg-primary aria-[current=page]:text-primary-foreground"
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
