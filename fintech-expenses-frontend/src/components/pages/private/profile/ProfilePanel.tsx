import type { SubmitEvent } from 'react';
import { FormPanel } from '@/components/shared/FormPanel';
import { Input } from '@/components/shared/Input';
import type { User } from '@/interfaces/auth';

interface ProfilePanelProps {
  user: User;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ProfilePanel({ user, open, onOpenChange }: ProfilePanelProps) {
  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    onOpenChange(false);
  }

  return (
    <FormPanel
      open={open}
      onOpenChange={onOpenChange}
      eyebrow="Conta"
      title="Editar perfil"
      description="Atualize seus dados de acesso. Deixe os campos de senha em branco para manter a atual."
      submitLabel="Salvar alterações"
      onSubmit={handleSubmit}
    >
      <Input
        label="Nome"
        name="name"
        autoComplete="name"
        defaultValue={user.name}
      />
      <Input
        label="E-mail"
        type="email"
        name="email"
        autoComplete="email"
        defaultValue={user.email}
      />
      <div className="mt-2 flex flex-col gap-4 border-t pt-4">
        <p className="eyebrow leading-3.25">Alterar senha</p>
        <Input
          label="Senha atual"
          type="password"
          name="currentPassword"
          autoComplete="current-password"
          placeholder="••••••••"
        />
        <Input
          label="Nova senha"
          type="password"
          name="newPassword"
          autoComplete="new-password"
          placeholder="Mínimo de 8 caracteres"
        />
      </div>
    </FormPanel>
  );
}
