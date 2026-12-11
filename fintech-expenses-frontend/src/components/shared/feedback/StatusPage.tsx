import { Link } from 'react-router';

interface StatusPageProps {
  title: string;
  description?: string;
  isError?: boolean;
}

export function StatusPage({
  title,
  description,
  isError = false,
}: StatusPageProps) {
  return (
    <main role={isError ? 'alert' : undefined} className="p-8">
      <h1 className="text-2xl">{title}</h1>
      {description && <p>{description}</p>}
      <Link to="/" reloadDocument={isError} className="underline">
        Voltar para o início
      </Link>
    </main>
  );
}
