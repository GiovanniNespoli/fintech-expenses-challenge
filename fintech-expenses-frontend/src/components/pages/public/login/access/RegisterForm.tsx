import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { FormAlert } from '@/components/pages/public/login/access/FormAlert';
import type { AuthFormProps } from '@/components/pages/public/login/access/LoginForm';
import { SubmitButton } from '@/components/pages/public/login/access/SubmitButton';
import { Input } from '@/components/shared/Input';
import { useAuthContext } from '@/contexts/AuthContext';
import { getApiError } from '@/lib/errors/errorMessages';
import { showFormErrors } from '@/lib/errors/formErrors';
import { registerSchema, type RegisterValues } from '@/schemas/auth';

export function RegisterForm({ email, onEmailChange }: AuthFormProps) {
  const { register: createAccount, isRegistering } = useAuthContext();
  const {
    register,
    handleSubmit,
    getValues,
    setError,
    formState: { errors },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', email, password: '' },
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
    <form
      noValidate
      aria-busy={isRegistering}
      onSubmit={handleSubmit((values) =>
        createAccount(values, { onError: handleError }),
      )}
      className="flex w-full flex-col gap-4.5 md:gap-5"
    >
      <Input
        label="Nome"
        autoComplete="name"
        placeholder="Como podemos te chamar"
        readOnly={isRegistering}
        error={errors.name?.message}
        {...register('name')}
      />
      <Input
        label="E-mail"
        type="email"
        autoComplete="email"
        placeholder="voce@empresa.com.br"
        readOnly={isRegistering}
        error={errors.email?.message}
        {...register('email', {
          onChange: (event) => onEmailChange(event.target.value),
        })}
      />
      <Input
        label="Senha"
        type="password"
        autoComplete="new-password"
        placeholder="Mínimo de 8 caracteres"
        readOnly={isRegistering}
        error={errors.password?.message}
        {...register('password')}
      />
      <FormAlert message={errors.root?.message} />
      <SubmitButton label="Criar conta" isPending={isRegistering} />
    </form>
  );
}
