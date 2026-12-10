import type { WorkoutStatus } from '@/components/WorkoutCard';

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
