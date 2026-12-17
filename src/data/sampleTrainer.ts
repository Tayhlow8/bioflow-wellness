import type { WorkoutStatus } from '@/components/WorkoutCard';
import type { Level, MuscleGroup } from '@/data/workoutOptions';

// Sample data for the trainer screens until the Supabase queries exist.
// Values mirror the Figma screen "Treinador · S4 Meus Treinos".

export type TrainerSummary = {
  trainerName: string;
  students: number;
  activeWorkouts: number;
  workouts: number;
  published: number;
};

export type WorkoutListItem = {
  id: string;
  title: string;
  exercises: number;
  durationMinutes: number;
  assignedCount: number;
  status: WorkoutStatus;
};

export const SAMPLE_TRAINER_SUMMARY: TrainerSummary = {
  trainerName: 'Felipe',
  students: 34,
  activeWorkouts: 6,
  workouts: 12,
  published: 8,
};

export const SAMPLE_WORKOUTS: readonly WorkoutListItem[] = [
  { id: 'w1', title: 'Força Upper Body — Semana 1', exercises: 6, durationMinutes: 45, assignedCount: 12, status: 'published' },
  { id: 'w2', title: 'HIIT Express', exercises: 5, durationMinutes: 20, assignedCount: 8, status: 'published' },
  { id: 'w3', title: 'Mobilidade Matinal', exercises: 4, durationMinutes: 15, assignedCount: 0, status: 'draft' },
  { id: 'w4', title: 'Pernas e Glúteos — Semana 2', exercises: 7, durationMinutes: 50, assignedCount: 5, status: 'published' },
  { id: 'w5', title: 'Core em 15 minutos', exercises: 4, durationMinutes: 15, assignedCount: 0, status: 'draft' },
  { id: 'w6', title: 'Full Body A', exercises: 6, durationMinutes: 40, assignedCount: 9, status: 'published' },
];

export type WorkoutTemplate = {
  id: string;
  title: string;
  exercises: number;
};

/** Ready-made workouts offered in "Começar de um modelo" (Novo Treino). Sample data until Supabase. */
export const SAMPLE_TEMPLATES: readonly WorkoutTemplate[] = [
  { id: 'full-body-a', title: 'Full Body A', exercises: 6 },
  { id: 'push-pull-legs', title: 'Push Pull Legs', exercises: 5 },
  { id: 'hipertrofia', title: 'Hipertrofia', exercises: 8 },
];

export type WorkoutExercise = {
  id: string;
  title: string;
  sets: number;
  reps: number;
  /** false = the trainer still has to record the video. */
  hasVideo: boolean;
  /** Rest between sets, in seconds. Shown as "60s desc." when set. */
  restSeconds?: number;
  /** Optional, chosen in Novo Exercício. */
  muscleGroup?: MuscleGroup;
};

/** "4 séries · 10 reps · 60s desc." (the rest only when the exercise has one). */
export function formatExerciseDetail({ sets, reps, restSeconds }: WorkoutExercise): string {
  const base = `${sets} ${sets === 1 ? 'série' : 'séries'} · ${reps} reps`;
  return restSeconds ? `${base} · ${restSeconds}s desc.` : base;
}

/** Exercises of each template (Montar Treino starts from these). Sample data until Supabase. */
export const SAMPLE_TEMPLATE_EXERCISES: Readonly<Record<string, readonly WorkoutExercise[]>> = {
  'full-body-a': [
    { id: 'supino-reto', title: 'Supino Reto', sets: 4, reps: 10, hasVideo: true },
    { id: 'supino-inclinado', title: 'Supino Inclinado', sets: 4, reps: 10, hasVideo: true },
    { id: 'crucifixo', title: 'Crucifixo', sets: 3, reps: 12, hasVideo: true },
    { id: 'desenvolvimento', title: 'Desenvolvimento', sets: 4, reps: 10, hasVideo: true },
    { id: 'elevacao-lateral', title: 'Elevação Lateral', sets: 3, reps: 15, hasVideo: true },
    { id: 'triceps-corda', title: 'Tríceps Corda', sets: 3, reps: 12, hasVideo: true },
  ],
  'push-pull-legs': [
    { id: 'supino-reto', title: 'Supino Reto', sets: 4, reps: 8, hasVideo: true },
    { id: 'remada-curvada', title: 'Remada Curvada', sets: 4, reps: 10, hasVideo: true },
    { id: 'agachamento-livre', title: 'Agachamento Livre', sets: 4, reps: 8, hasVideo: true },
    { id: 'desenvolvimento', title: 'Desenvolvimento', sets: 3, reps: 10, hasVideo: false },
    { id: 'rosca-direta', title: 'Rosca Direta', sets: 3, reps: 12, hasVideo: true },
  ],
  hipertrofia: [
    { id: 'supino-reto', title: 'Supino Reto', sets: 4, reps: 10, hasVideo: true },
    { id: 'puxada-frontal', title: 'Puxada Frontal', sets: 4, reps: 10, hasVideo: true },
    { id: 'leg-press', title: 'Leg Press', sets: 4, reps: 12, hasVideo: true },
    { id: 'cadeira-extensora', title: 'Cadeira Extensora', sets: 3, reps: 15, hasVideo: true },
    { id: 'mesa-flexora', title: 'Mesa Flexora', sets: 3, reps: 12, hasVideo: false },
    { id: 'elevacao-lateral', title: 'Elevação Lateral', sets: 3, reps: 15, hasVideo: true },
    { id: 'rosca-direta', title: 'Rosca Direta', sets: 3, reps: 12, hasVideo: true },
    { id: 'triceps-corda', title: 'Tríceps Corda', sets: 3, reps: 12, hasVideo: true },
  ],
};

/** The trainer's exercise library (Adicionar exercícios). Sample data until Supabase. */
export const SAMPLE_LIBRARY: readonly WorkoutExercise[] = [
  { id: 'abdominal-supra', title: 'Abdominal Supra', sets: 3, reps: 15, hasVideo: true, muscleGroup: 'Core' },
  { id: 'agachamento-livre', title: 'Agachamento Livre', sets: 4, reps: 8, hasVideo: true, muscleGroup: 'Pernas' },
  { id: 'cadeira-extensora', title: 'Cadeira Extensora', sets: 3, reps: 15, hasVideo: true, muscleGroup: 'Pernas' },
  { id: 'crucifixo', title: 'Crucifixo', sets: 3, reps: 12, hasVideo: true, muscleGroup: 'Peito' },
  { id: 'desenvolvimento', title: 'Desenvolvimento', sets: 4, reps: 10, hasVideo: true, muscleGroup: 'Ombros' },
  { id: 'elevacao-lateral', title: 'Elevação Lateral', sets: 3, reps: 15, hasVideo: true, muscleGroup: 'Ombros' },
  { id: 'leg-press', title: 'Leg Press', sets: 4, reps: 12, hasVideo: true, muscleGroup: 'Pernas' },
  { id: 'mesa-flexora', title: 'Mesa Flexora', sets: 3, reps: 12, hasVideo: false, muscleGroup: 'Pernas' },
  { id: 'puxada-frontal', title: 'Puxada Frontal', sets: 4, reps: 10, hasVideo: true, muscleGroup: 'Costas' },
  { id: 'remada-curvada', title: 'Remada Curvada', sets: 4, reps: 10, hasVideo: true, muscleGroup: 'Costas' },
  { id: 'rosca-direta', title: 'Rosca Direta', sets: 3, reps: 12, hasVideo: true, muscleGroup: 'Braços' },
  { id: 'supino-inclinado', title: 'Supino Inclinado', sets: 4, reps: 10, hasVideo: true, muscleGroup: 'Peito' },
  { id: 'supino-reto', title: 'Supino Reto', sets: 4, reps: 10, hasVideo: true, muscleGroup: 'Peito' },
  { id: 'triceps-corda', title: 'Tríceps Corda', sets: 3, reps: 12, hasVideo: true, muscleGroup: 'Braços' },
];

export type WorkoutDetail = WorkoutListItem & {
  /** Level chosen in Novo Treino (optional there). */
  level?: Level;
  /** The exercises themselves (`exercises` is their count). */
  exerciseList: readonly WorkoutExercise[];
  /** Names of the students the workout is assigned to (length = assignedCount). */
  students: readonly string[];
};

const WORKOUT_EXTRAS: Readonly<Record<string, { level: Level; exerciseList: readonly WorkoutExercise[] }>> = {
  w1: {
    level: 'Intermediário',
    exerciseList: [
      { id: 'supino-reto', title: 'Supino Reto', sets: 4, reps: 10, restSeconds: 60, hasVideo: true },
      { id: 'remada-curvada', title: 'Remada Curvada', sets: 4, reps: 10, restSeconds: 60, hasVideo: true },
      { id: 'desenvolvimento', title: 'Desenvolvimento', sets: 3, reps: 12, restSeconds: 45, hasVideo: true },
      { id: 'rosca-direta', title: 'Rosca Direta', sets: 3, reps: 12, restSeconds: 45, hasVideo: true },
      { id: 'elevacao-lateral', title: 'Elevação Lateral', sets: 3, reps: 15, restSeconds: 45, hasVideo: true },
      { id: 'triceps-corda', title: 'Tríceps Corda', sets: 3, reps: 12, restSeconds: 45, hasVideo: true },
    ],
  },
  w2: {
    level: 'Avançado',
    exerciseList: [
      { id: 'burpee', title: 'Burpee', sets: 4, reps: 12, restSeconds: 30, hasVideo: true },
      { id: 'agachamento-salto', title: 'Agachamento com Salto', sets: 4, reps: 15, restSeconds: 30, hasVideo: true },
      { id: 'mountain-climber', title: 'Mountain Climber', sets: 4, reps: 20, restSeconds: 30, hasVideo: false },
      { id: 'polichinelo', title: 'Polichinelo', sets: 4, reps: 30, restSeconds: 20, hasVideo: true },
      { id: 'abdominal-bicicleta', title: 'Abdominal Bicicleta', sets: 4, reps: 20, restSeconds: 30, hasVideo: true },
    ],
  },
  w3: {
    level: 'Iniciante',
    exerciseList: [
      { id: 'rotacao-quadril', title: 'Rotação de Quadril', sets: 2, reps: 10, restSeconds: 20, hasVideo: true },
      { id: 'gato-camelo', title: 'Gato-Camelo', sets: 2, reps: 10, restSeconds: 20, hasVideo: true },
      { id: 'mobilidade-ombro', title: 'Mobilidade de Ombro', sets: 2, reps: 12, restSeconds: 20, hasVideo: false },
      { id: 'alongamento-posterior', title: 'Alongamento de Posterior', sets: 2, reps: 8, restSeconds: 20, hasVideo: true },
    ],
  },
  w4: {
    level: 'Intermediário',
    exerciseList: [
      { id: 'agachamento-livre', title: 'Agachamento Livre', sets: 4, reps: 8, restSeconds: 90, hasVideo: true },
      { id: 'leg-press', title: 'Leg Press', sets: 4, reps: 12, restSeconds: 60, hasVideo: true },
      { id: 'cadeira-extensora', title: 'Cadeira Extensora', sets: 3, reps: 15, restSeconds: 45, hasVideo: true },
      { id: 'mesa-flexora', title: 'Mesa Flexora', sets: 3, reps: 12, restSeconds: 45, hasVideo: false },
      { id: 'elevacao-pelvica', title: 'Elevação Pélvica', sets: 4, reps: 10, restSeconds: 60, hasVideo: true },
      { id: 'afundo', title: 'Afundo', sets: 3, reps: 10, restSeconds: 60, hasVideo: true },
      { id: 'panturrilha-em-pe', title: 'Panturrilha em Pé', sets: 4, reps: 15, restSeconds: 30, hasVideo: true },
    ],
  },
  w5: {
    level: 'Iniciante',
    exerciseList: [
      { id: 'abdominal-supra', title: 'Abdominal Supra', sets: 3, reps: 15, restSeconds: 30, hasVideo: true },
      { id: 'abdominal-infra', title: 'Abdominal Infra', sets: 3, reps: 12, restSeconds: 30, hasVideo: true },
      { id: 'abdominal-bicicleta', title: 'Abdominal Bicicleta', sets: 3, reps: 20, restSeconds: 30, hasVideo: true },
      { id: 'elevacao-pernas', title: 'Elevação de Pernas', sets: 3, reps: 12, restSeconds: 30, hasVideo: false },
    ],
  },
  w6: {
    level: 'Iniciante',
    exerciseList: (SAMPLE_TEMPLATE_EXERCISES['full-body-a'] ?? []).map((e) => ({ ...e, restSeconds: 60 })),
  },
};

/** Everything the Detalhe do Treino screen shows, or undefined for an unknown id. Sample data until Supabase. */
export function getSampleWorkoutDetail(id: string): WorkoutDetail | undefined {
  const workout = SAMPLE_WORKOUTS.find((w) => w.id === id);
  const extras = WORKOUT_EXTRAS[id];
  if (!workout || !extras) return undefined;
  // Assigned to the first active students (pending ones can't receive workouts yet).
  const active = SAMPLE_STUDENTS.filter((st) => st.status === 'active').map((st) => st.name);
  return { ...workout, ...extras, students: active.slice(0, workout.assignedCount) };
}

export type StudentStatus = 'active' | 'pending';

export type StudentListItem = {
  id: string;
  name: string;
  /** active = accepted the invite; pending = invite sent, not accepted yet. */
  status: StudentStatus;
  /** Current workout (active students). */
  workoutTitle?: string;
  /** Share of this week's planned sessions done, from 0 to 1 (active students). */
  weekProgress?: number;
};

const STUDENT_NAMES = [
  'Ana Souza', 'Bruno Lima', 'Carla Dias', 'Diego Rocha', 'Elisa Rocha', 'Fábio Nunes', 'Gabriela Pires',
  'Henrique Alves', 'Isabela Costa', 'João Pedro Reis', 'Karina Melo', 'Lucas Ferreira', 'Mariana Teixeira',
  'Natália Gomes', 'Otávio Prado', 'Paula Ribeiro', 'Rafael Moura', 'Sabrina Lopes', 'Thiago Barros',
  'Vanessa Cunha', 'William Duarte', 'Yasmin Farias', 'André Campos', 'Beatriz Vieira', 'Caio Mendes',
  'Débora Freitas', 'Eduardo Santana', 'Fernanda Araújo', 'Gustavo Pinto', 'Helena Castro', 'Igor Batista',
  'Júlia Monteiro', 'Leonardo Sales', 'Mônica Brito',
];
/** Students who haven't accepted the invite yet (Carla Dias is the one shown in Figma). */
const PENDING = new Set(['Carla Dias', 'Karina Melo', 'Sabrina Lopes', 'Caio Mendes', 'Igor Batista']);
const WEEK_PROGRESS = [0.8, 0.45, 0, 0.6, 1, 0.25, 0.7, 0.5, 0.9, 0.35, 0, 0.65, 0.15];
const ACTIVE_WORKOUTS = SAMPLE_WORKOUTS.filter((w) => w.status === 'published').map((w) => w.title);

/** The trainer's students (S5 Alunos). Sample data until Supabase; the first 4 match Figma. */
export const SAMPLE_STUDENTS: readonly StudentListItem[] = STUDENT_NAMES.map((name, i) => {
  const id = `s${i + 1}`;
  if (PENDING.has(name)) return { id, name, status: 'pending' };
  return {
    id,
    name,
    status: 'active',
    workoutTitle: ACTIVE_WORKOUTS[i % ACTIVE_WORKOUTS.length],
    weekProgress: WEEK_PROGRESS[i % WEEK_PROGRESS.length],
  };
});

/** Rough session length: ~40 s per set plus the rest after it (60 s when not set), rounded to 5 min. */
export function estimateDurationMinutes(exercises: readonly WorkoutExercise[]): number {
  const seconds = exercises.reduce((total, e) => total + e.sets * (40 + (e.restSeconds ?? 60)), 0);
  return Math.max(5, Math.round(seconds / 60 / 5) * 5);
}
