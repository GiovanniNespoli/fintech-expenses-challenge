export function RouteError() {
  return (
    <main role="alert" className="p-8">
      <h1 className="text-2xl">Algo deu errado</h1>
      <p>Não foi possível abrir esta página.</p>
      <a href="/" className="underline">
        Voltar para o início
      </a>
    </main>
  );
}
