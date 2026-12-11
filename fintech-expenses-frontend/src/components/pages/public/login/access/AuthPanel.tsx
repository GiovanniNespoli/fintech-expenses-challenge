import { type PointerEvent, useState } from 'react';
import * as m from 'motion/react-m';
import { Link } from 'react-router';
import { AuthTabs } from '@/components/pages/public/login/access/AuthTabs';
import { Crossfade } from '@/components/pages/public/login/access/Crossfade';
import { LoginForm } from '@/components/pages/public/login/access/LoginForm';
import { RegisterForm } from '@/components/pages/public/login/access/RegisterForm';
import { TeckWordmark } from '@/components/shared/TeckWordmark';
import { Button } from '@/components/ui/button';
import type { AuthMode } from '@/hooks/useAuthStage';
import { useMotionDelays } from '@/hooks/useMotionDelays';
import { fade, resize } from '@/lib/motion';

const COPY = {
  login: {
    title: 'Bem-vindo de volta.',
    description:
      'Entre com seu e-mail e senha para ver o saldo e as transações da sua conta.',
    help: 'Não tem conta? Use a aba Criar conta',
    helpDetail: ': nome, e-mail e senha',
  },
  register: {
    title: 'Crie sua conta.',
    description:
      'Informe nome, e-mail e senha para começar a registrar suas transações.',
    help: 'Já tem conta? Use a aba Entrar',
    helpDetail: '',
  },
} as const;

const ITEM = {
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0, transition: fade },
};

interface AuthPanelProps {
  mode: AuthMode;
  onDragStart: (event: PointerEvent) => void;
}

export function AuthPanel({ mode, onDragStart }: AuthPanelProps) {
  const [email, setEmail] = useState('');
  const delays = useMotionDelays();
  const { title, description, help, helpDetail } = COPY[mode];
  const Form = mode === 'login' ? LoginForm : RegisterForm;

  return (
    <m.main
      aria-labelledby="auth-title"
      variants={{
        visible: {
          transition: {
            delayChildren: delays.content,
            staggerChildren: delays.contentStep,
          },
        },
      }}
      initial="hidden"
      animate="visible"
      className="flex max-h-[85dvh] flex-col items-center gap-4.5 overflow-x-hidden overflow-y-auto px-5 pb-8 md:h-full md:max-h-none md:items-stretch md:justify-between md:gap-8 md:px-8 md:pt-7 lg:px-16"
    >
      <m.div
        variants={ITEM}
        className="flex items-center justify-between max-md:hidden"
      >
        <TeckWordmark />
        <Button asChild variant="ghost" size="sm">
          <Link to="/">
            <span aria-hidden>←</span> Voltar
          </Link>
        </Button>
      </m.div>

      <m.div
        layout="position"
        transition={{ layout: resize }}
        className="flex w-full flex-col items-center gap-4.5 md:items-start md:gap-5"
      >
        <m.div
          variants={ITEM}
          onPointerDown={onDragStart}
          className="flex w-full flex-col gap-1.5 max-md:touch-none max-md:pt-3 max-md:select-none md:gap-2.5"
        >
          <div
            aria-hidden
            className="mx-auto mb-3 h-1 w-10 rounded-sm bg-muted md:hidden"
          />
          <div className="flex items-center justify-between">
            <p className="eyebrow leading-3.25 text-muted-foreground max-md:text-[10px]">
              Acesso
            </p>
            <Link
              to="/"
              className="-m-2 p-2 text-xs leading-none font-medium focus-ring md:hidden"
            >
              Fechar <span aria-hidden>✕</span>
            </Link>
          </div>
          <Crossfade id={mode} className="flex flex-col gap-2.5">
            <h1
              id="auth-title"
              tabIndex={-1}
              className="font-heading text-4xl leading-[1.3] tracking-[-0.5px] italic outline-none md:text-5xl md:leading-[1.3]"
            >
              {title}
            </h1>
            <p className="max-w-100 text-sm leading-normal text-muted-foreground max-md:hidden">
              {description}
            </p>
          </Crossfade>
        </m.div>
        <m.div variants={ITEM} className="flex w-full flex-col gap-5">
          <div className="h-px bg-border-strong max-md:hidden" />
          <AuthTabs mode={mode} />
        </m.div>
        <m.div variants={ITEM} className="w-full">
          <Crossfade
            id={mode}
            className="flex flex-col gap-4.5 max-md:items-center md:gap-5"
          >
            <Form email={email} onEmailChange={setEmail} />
            <p className="text-xs text-muted-foreground">
              {help}
              <span className="max-md:hidden">{helpDetail}</span>.
            </p>
          </Crossfade>
        </m.div>
      </m.div>

      <m.div
        variants={ITEM}
        className="flex justify-between gap-4 text-xs text-muted-foreground max-md:hidden"
      >
        <p>© 2026 Teck Soluções</p>
        <p>Seus dados ficam visíveis só para você.</p>
      </m.div>
    </m.main>
  );
}
