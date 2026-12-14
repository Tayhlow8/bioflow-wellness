import { useSyncExternalStore } from 'react';
import {
  SAMPLE_WORKOUTS,
  estimateDurationMinutes,
  getSampleWorkoutDetail,
  type WorkoutDetail,
} from '@/data/sampleTrainer';
import type { WorkoutDraft } from '@/state/workoutDraft';

// The trainer's workouts (S4 Meus Treinos, Detalhe do Treino, Enviar Treino).
// Starts from the sample workouts and lives in memory only until it is saved to Supabase.

let workouts: readonly WorkoutDetail[] = SAMPLE_WORKOUTS.map((w) => getSampleWorkoutDetail(w.id)).filter(
  (w): w is WorkoutDetail => w !== undefined,
);
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getWorkouts(): readonly WorkoutDetail[] {
  return workouts;
}

export function getWorkout(id: string): WorkoutDetail | undefined {
  return workouts.find((w) => w.id === id);
}

export function useWorkouts(): readonly WorkoutDetail[] {
  return useSyncExternalStore(subscribe, getWorkouts, getWorkouts);
}

export function useWorkout(id: string | undefined): WorkoutDetail | undefined {
  const all = useWorkouts();
  return id ? all.find((w) => w.id === id) : undefined;
}

/**
 * Publishes the draft to these students (Enviar Treino). An edited workout keeps its id and adds the
 * new students to the ones it had; a new workout goes to the top of the list. Returns the workout.
 */
export function sendWorkout(draft: WorkoutDraft, studentNames: readonly string[]): WorkoutDetail {
  const existing = draft.workoutId ? getWorkout(draft.workoutId) : undefined;
  const students = [...new Set([...(existing?.students ?? []), ...studentNames])];
  const base = {
    title: draft.name,
    exerciseList: draft.exercises,
    exercises: draft.exercises.length,
    students,
    assignedCount: students.length,
    status: 'published' as const,
  };
  let sent: WorkoutDetail;
  if (existing) {
    sent = { ...existing, ...base };
    workouts = workouts.map((w) => (w.id === existing.id ? sent : w));
  } else {
    let n = workouts.length + 1;
    while (workouts.some((w) => w.id === `w${n}`)) n++;
    sent = {
      ...base,
      id: `w${n}`,
      level: draft.level ?? undefined,
      durationMinutes: estimateDurationMinutes(draft.exercises),
    };
    workouts = [sent, ...workouts];
  }
  listeners.forEach((listener) => listener());
  return sent;
}
