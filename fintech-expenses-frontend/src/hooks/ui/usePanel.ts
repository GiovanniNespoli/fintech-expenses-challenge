import { useState } from 'react';

interface PanelState<T> {
  isOpen: boolean;
  item?: T;
  version: number;
}

export type Panel<T> = ReturnType<typeof usePanel<T>>;

export function usePanel<T = undefined>() {
  const [{ isOpen, item, version }, setState] = useState<PanelState<T>>({
    isOpen: false,
    version: 0,
  });

  return {
    isOpen,
    item,
    key: version,
    show: (next?: T) =>
      setState((current) => ({
        isOpen: true,
        item: next,
        version: current.version + 1,
      })),
    setOpen: (open: boolean) =>
      setState((current) => ({ ...current, isOpen: open })),
  };
}
