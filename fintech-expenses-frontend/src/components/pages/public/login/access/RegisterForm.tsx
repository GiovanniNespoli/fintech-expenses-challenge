import type { FormEvent } from 'react';
import type { AuthFormProps } from '@/components/pages/public/login/access/LoginForm';
import { Input } from '@/components/shared/Input';
import { Button } from '@/components/ui/button';

export function RegisterForm({ email, onEmailChange }: AuthFormProps) {
  const handleSubmit = (event: FormEvent) => event.preventDefault();

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className="flex w-full flex-col gap-4.5 md:gap-5"
    >
      <Input
        label="Nome"
        name="name"
        autoComplete="name"
        placeholder="Como podemos te chamar"
      />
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
        autoComplete="new-password"
        placeholder="Mínimo de 8 caracteres"
      />
      <Button type="submit">Criar conta</Button>
    </form>
  );
}
