// Fixed choices of the workout setup (Figma "Novo Treino (setup)", 750:1958).

export const MUSCLE_GROUPS = ['Peito', 'Costas', 'Ombros', 'Braços', 'Pernas', 'Core'] as const;
export type MuscleGroup = (typeof MUSCLE_GROUPS)[number];

/** "Profissional" is for athletes coached by the trainer. */
export const LEVELS = ['Iniciante', 'Intermediário', 'Avançado', 'Profissional'] as const;
export type Level = (typeof LEVELS)[number];

export const RESTRICTIONS = ['Idoso', 'Gestante', 'Lesão'] as const;
export type Restriction = (typeof RESTRICTIONS)[number];

/** Stepper limits for an exercise (Novo Exercício, Editar séries e reps). Descanso in seconds. */
export const EXERCISE_LIMITS = {
  sets: { min: 1, max: 10 },
  reps: { min: 1, max: 50 },
  rest: { min: 0, max: 300, step: 15 },
} as const;

/** Rest used when an exercise has none set (sample templates). */
export const DEFAULT_REST_SECONDS = 60;

export const formatSets = (v: number) => `${v} ${v === 1 ? 'série' : 'séries'}`;
export const formatReps = (v: number) => `${v} reps`;
export const formatRest = (v: number) => (v === 0 ? 'Sem descanso' : `${v}s`);
