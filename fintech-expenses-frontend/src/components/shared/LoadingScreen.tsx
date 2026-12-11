import { useEffect, useState, type CSSProperties } from 'react';
import { TeckLoader } from '@/components/shared/TeckLoader';
import { TECK_LAP_SECONDS } from '@/components/shared/teckLogo';

const LAP_MS = TECK_LAP_SECONDS * 1000;
const LAP_STYLE = { '--tk-duration': `${TECK_LAP_SECONDS}s` } as CSSProperties;

const DEFAULT_MESSAGES = [
  'Carregando seus dados…',
  'Comparando entradas com saídas…',
  'Somando o saldo do período…',
  'Organizando as categorias…',
  'Montando os gráficos…',
] as const;

interface LoadingScreenProps {
  isLoading: boolean;
  messages?: readonly string[];
}

export function LoadingScreen({
  isLoading,
  messages = DEFAULT_MESSAGES,
}: LoadingScreenProps) {
  const [isMounted, setIsMounted] = useState(isLoading);
  const [step, setStep] = useState(0);
  const isOpen = isLoading;

  if (isLoading && !isMounted) setIsMounted(true);

  useEffect(() => {
    if (!isOpen) return;
    const interval = setInterval(() => setStep((s) => s + 1), LAP_MS);
    return () => clearInterval(interval);
  }, [isOpen]);

  if (!isMounted) return null;

  return (
    <div
      data-state={isOpen ? 'open' : 'closed'}
      onAnimationEnd={(event) => {
        if (!isOpen && event.target === event.currentTarget) {
          setIsMounted(false);
        }
      }}
      style={LAP_STYLE}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-10 bg-background p-6 duration-500 ease-smooth data-closed:pointer-events-none data-closed:animate-out data-closed:fade-out-0 data-closed:fill-mode-forwards"
    >
      <TeckLoader
        withWordmark
        label="Carregando o painel…"
        className="w-60 md:w-80"
      />
      <p key={step} aria-hidden="true" className="tk-message eyebrow">
        {messages[step % messages.length]}
      </p>
    </div>
  );
}
