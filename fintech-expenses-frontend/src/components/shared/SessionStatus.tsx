import { TeckWordmark } from '@/components/shared/TeckWordmark';
import { Button } from '@/components/ui/button';
import { useAuthContext } from '@/contexts/AuthContext';

export function SessionStatus() {
  const { isLoadingUser, reloadUser, logout } = useAuthContext();

  return (
    <main className="flex h-dvh flex-col items-center justify-center gap-5 p-5 text-center">
      <TeckWordmark
        className={isLoadingUser ? 'motion-safe:animate-pulse' : undefined}
      />
      {isLoadingUser ? (
        <p role="status" className="sr-only">
          Carregando sua conta…
        </p>
      ) : (
        <>
          <p role="alert" className="text-sm text-muted-foreground">
            Não foi possível carregar sua conta.
          </p>
          <div className="flex gap-3">
            <Button variant="outline" onClick={logout}>
              Sair
            </Button>
            <Button onClick={() => void reloadUser()}>Tentar de novo</Button>
          </div>
        </>
      )}
    </main>
  );
}
