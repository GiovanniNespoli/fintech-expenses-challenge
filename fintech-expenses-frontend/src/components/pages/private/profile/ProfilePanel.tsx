import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { FormPanel } from '@/components/shared/form/FormPanel';
import { Input } from '@/components/shared/form/Input';
import { useAuthContext } from '@/contexts/AuthContext';
import type { User } from '@/interfaces/auth';
import { getApiError } from '@/lib/errors/errorMessages';
import { showFormErrors } from '@/lib/errors/formErrors';
import { profileSchema, type ProfileValues } from '@/schemas/profile';

interface ProfilePanelProps {
  user: User;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ProfilePanel({ user, open, onOpenChange }: ProfilePanelProps) {
  const { updateProfile, isUpdatingProfile } = useAuthContext();
  const {
    register,
    handleSubmit,
    getValues,
    setError,
    formState: { errors },
  } = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: user.name, email: user.email },
  });

  function handleError(error: Error) {
    if (getApiError(error)?.code === 'CONFLICT') {
      setError(
        'email',
        { message: 'Este e-mail já está cadastrado.' },
        { shouldFocus: true },
      );
      return;
    }

    showFormErrors(error, { getValues, setError });
  }

  return (
    <FormPanel
      open={open}
      onOpenChange={onOpenChange}
      eyebrow="Conta"
      title="Editar perfil"
      description="Atualize seu nome e o e-mail que você usa para entrar."
      submitLabel="Salvar alterações"
      isSaving={isUpdatingProfile}
      error={errors.root?.message}
      onSubmit={handleSubmit((values) =>
        updateProfile(values, {
          onSuccess: () => onOpenChange(false),
          onError: handleError,
        }),
      )}
    >
      <Input
        label="Nome"
        autoComplete="name"
        maxLength={120}
        error={errors.name?.message}
        {...register('name')}
      />
      <Input
        label="E-mail"
        type="email"
        autoComplete="email"
        maxLength={255}
        error={errors.email?.message}
        {...register('email')}
      />
    </FormPanel>
  );
}
