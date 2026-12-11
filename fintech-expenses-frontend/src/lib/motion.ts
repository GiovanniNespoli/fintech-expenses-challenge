export const ease = [0.22, 1, 0.36, 1] as const;

export const morph = { duration: 0.7, ease } as const;
export const fade = { duration: 0.25, ease } as const;
export const quick = { duration: 0.17, ease } as const;
export const resize = { duration: 0.28, ease } as const;

export const DELAYS = {
  leave: 0.17,
  cards: 0.08,
  cardStep: 0.04,
  content: 0.42,
  contentStep: 0.055,
  phrase: 0.53,
  invite: 0.62,
};
