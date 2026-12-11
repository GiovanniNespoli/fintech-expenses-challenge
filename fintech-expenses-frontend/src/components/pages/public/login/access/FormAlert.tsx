export function FormAlert({ message }: { message?: string }) {
  if (!message) return null;

  return (
    <p
      role="alert"
      className="border-l-3 border-destructive bg-expense-subtle px-3 py-2.5 text-sm text-destructive"
    >
      {message}
    </p>
  );
}
