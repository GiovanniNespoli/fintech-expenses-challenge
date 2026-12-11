import { StatusPage } from '@/components/shared/feedback/StatusPage';

export function RouteError() {
  return (
    <StatusPage
      isError
      title="Algo deu errado"
      description="Não foi possível abrir esta página."
    />
  );
}
