export const spring = {
  fast: { type: "spring", stiffness: 500, damping: 40, mass: 0.7 },
  standard: { type: "spring", stiffness: 320, damping: 34, mass: 0.8 },
  emphasized: { type: "spring", stiffness: 260, damping: 32, mass: 1 },
} as const;

export const fade = {
  duration: 0.12,
  ease: [0.22, 1, 0.36, 1] as const,
};

export function settle(preset: keyof typeof spring, delay = 0) {
  return { ...spring[preset], delay, opacity: { ...fade, delay } };
}
