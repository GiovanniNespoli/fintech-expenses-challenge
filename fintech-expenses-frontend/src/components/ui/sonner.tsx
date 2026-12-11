import { Toaster as Sonner, type ToasterProps } from 'sonner';

const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      theme="light"
      // No rodapé, o aviso cobriria o botão Salvar do painel lateral.
      position="top-center"
      style={{ '--width': '360px' } as React.CSSProperties}
      toastOptions={{
        unstyled: true,
        classNames: {
          toast:
            'relative w-(--width) rounded-md border bg-popover py-3.5 pr-4 pl-7.25 font-sans text-popover-foreground shadow-popover before:absolute before:inset-y-3.5 before:left-3.5 before:w-0.75 before:bg-info data-[type=error]:before:bg-destructive data-[type=success]:before:bg-income',
          icon: 'hidden',
          title: 'text-sm font-bold',
          description: 'mt-0.5 text-[13px] leading-4.5 text-muted-foreground',
        },
      }}
      {...props}
    />
  );
};

export { Toaster };
