import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { FormAlert } from '@/components/pages/public/login/access/FormAlert';
import { SubmitButton } from '@/components/pages/public/login/access/SubmitButton';
import { Input } from '@/components/shared/Input';
import { useAuthContext } from '@/contexts/AuthContext';
import { showFormErrors } from '@/lib/errors/formErrors';
import { loginSchema, type LoginValues } from '@/schemas/auth';

export interface AuthFormProps {
  email: string;
  onEmailChange: (email: string) => void;
}

export function LoginForm({ email, onEmailChange }: AuthFormProps) {
  const { login, isLoggingIn } = useAuthContext();
  const {
    register,
    handleSubmit,
    getValues,
    setError,
    formState: { errors },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email, password: '' },
  });

  function handleError(error: Error) {
    showFormErrors(
      error,
      { getValues, setError },
      { UNAUTHORIZED: 'E-mail ou senha incorretos.' },
    );
  }

  return (
    <form
      noValidate
      aria-busy={isLoggingIn}
      onSubmit={handleSubmit((values) =>
        login(values, { onError: handleError }),
      )}
      className="flex w-full flex-col gap-4.5 md:gap-5"
    >
      <Input
        label="E-mail"
        type="email"
        autoComplete="email"
        placeholder="voce@empresa.com.br"
        readOnly={isLoggingIn}
        error={errors.email?.message}
        {...register('email', {
          onChange: (event) => onEmailChange(event.target.value),
        })}
      />
      <Input
        label="Senha"
        type="password"
        autoComplete="current-password"
        placeholder="••••••••"
        readOnly={isLoggingIn}
        error={errors.password?.message}
        {...register('password')}
      />
      <FormAlert message={errors.root?.message} />
      <SubmitButton label="Entrar" isPending={isLoggingIn} />
    </form>
  );
}
