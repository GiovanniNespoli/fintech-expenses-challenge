import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { AuthForm } from '@/components/pages/public/login/access/AuthForm';
import { Input } from '@/components/shared/form/Input';
import { useAuthContext } from '@/contexts/AuthContext';
import { showFormErrors } from '@/lib/errors/formErrors';
import { loginSchema, type LoginValues } from '@/schemas/auth';

export interface AuthEmailProps {
  email: string;
  onEmailChange: (email: string) => void;
}

export function LoginForm({ email, onEmailChange }: AuthEmailProps) {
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
    <AuthForm
      submitLabel="Entrar"
      isPending={isLoggingIn}
      error={errors.root?.message}
      onSubmit={handleSubmit((values) =>
        login(values, { onError: handleError }),
      )}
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
    </AuthForm>
  );
}
