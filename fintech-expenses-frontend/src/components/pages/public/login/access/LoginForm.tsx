import type { FormEvent } from 'react';
import { Input } from '@/components/shared/Input';
import { Button } from '@/components/ui/button';

export interface AuthFormProps {
  email: string;
  onEmailChange: (email: string) => void;
}

export function LoginForm({ email, onEmailChange }: AuthFormProps) {
  const handleSubmit = (event: FormEvent) => event.preventDefault();

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className="flex w-full flex-col gap-4.5 md:gap-5"
    >
      <Input
        label="E-mail"
        type="email"
        name="email"
        autoComplete="email"
        placeholder="voce@empresa.com.br"
        value={email}
        onChange={(event) => onEmailChange(event.target.value)}
      />
      <Input
        label="Senha"
        type="password"
        name="password"
        autoComplete="current-password"
        placeholder="••••••••"
      />
      <Button type="submit">Entrar</Button>
    </form>
  );
}
