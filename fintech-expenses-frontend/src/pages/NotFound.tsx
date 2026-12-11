import { Link } from 'react-router';

export function NotFound() {
  return (
    <main className="p-8">
      <h1 className="text-2xl">Página não encontrada</h1>
      <Link to="/" className="underline">
        Voltar para o início
      </Link>
    </main>
  );
}
