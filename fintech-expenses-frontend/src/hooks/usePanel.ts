import { useState } from 'react';

interface PanelState<T> {
  isOpen: boolean;
  item?: T;
}

export type Panel<T> = ReturnType<typeof usePanel<T>>;

export function usePanel<T = undefined>() {
  const [{ isOpen, item }, setState] = useState<PanelState<T>>({
    isOpen: false,
  });

  return {
    isOpen,
    item,
    show: (next?: T) => setState({ isOpen: true, item: next }),
    setOpen: (open: boolean) =>
      setState((current) => ({ ...current, isOpen: open })),
  };
}
