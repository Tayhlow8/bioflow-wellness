// Fixed choices of the workout setup (Figma "Novo Treino (setup)", 750:1958).

export const MUSCLE_GROUPS = ['Peito', 'Costas', 'Ombros', 'Braços', 'Pernas', 'Core'] as const;
export type MuscleGroup = (typeof MUSCLE_GROUPS)[number];

/** "Profissional" is for athletes coached by the trainer. */
export const LEVELS = ['Iniciante', 'Intermediário', 'Avançado', 'Profissional'] as const;
export type Level = (typeof LEVELS)[number];

export const RESTRICTIONS = ['Idoso', 'Gestante', 'Lesão'] as const;
export type Restriction = (typeof RESTRICTIONS)[number];
