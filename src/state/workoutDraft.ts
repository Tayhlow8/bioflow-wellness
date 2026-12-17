import { useSyncExternalStore } from 'react';
import { SAMPLE_TEMPLATE_EXERCISES, type WorkoutExercise } from '@/data/sampleTrainer';
import type { Level } from '@/data/workoutOptions';

// The workout being prescribed (Novo Treino → Montar Treino → Adicionar exercícios),
// or an existing one being edited (Detalhe do Treino → "Editar treino" → Montar Treino).
// Lives in memory only, shared between those screens, until it is saved to Supabase.

export type WorkoutDraft = {
  name: string;
  /** Template id, or null for "Criar do zero" and for an existing workout. */
  templateId: string | null;
  /** Id of the existing workout being edited; null for a new one. */
  workoutId: string | null;
  /** Level chosen in Novo Treino (optional). */
  level: Level | null;
  exercises: readonly WorkoutExercise[];
};

let draft: WorkoutDraft | null = null;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function build(name: string, templateId: string | null, level: Level | null = null): WorkoutDraft {
  return {
    name,
    templateId,
    workoutId: null,
    level,
    exercises: templateId ? [...(SAMPLE_TEMPLATE_EXERCISES[templateId] ?? [])] : [],
  };
}

export function getWorkoutDraft(): WorkoutDraft | null {
  return draft;
}

/** Starts a new draft from the setup screen (replaces any previous one). */
export function startWorkoutDraft(name: string, templateId: string | null, level: Level | null = null): WorkoutDraft {
  draft = build(name, templateId, level);
  emit();
  return draft;
}

/** Starts editing an existing workout with its current exercises (replaces any previous draft). */
export function editWorkoutDraft(
  workoutId: string,
  name: string,
  exercises: readonly WorkoutExercise[],
  level: Level | null = null,
): WorkoutDraft {
  draft = { name, templateId: null, workoutId, level, exercises: [...exercises] };
  emit();
  return draft;
}

/**
 * Returns the current draft, or creates one without notifying listeners.
 * For screens opened directly (URL, gallery) that need a draft during their first render.
 */
export function ensureWorkoutDraft(name: string, templateId: string | null): WorkoutDraft {
  if (!draft) draft = build(name, templateId);
  return draft;
}

export function setDraftExercises(exercises: readonly WorkoutExercise[]) {
  if (!draft) return;
  draft = { ...draft, exercises };
  emit();
}

/** Appends exercises at the end (Adicionar exercícios). */
export function addDraftExercises(items: readonly WorkoutExercise[]) {
  const base = draft ?? build('Novo treino', null);
  draft = { ...base, exercises: [...base.exercises, ...items] };
  emit();
}

/** Changes one exercise of the draft (Editar séries e reps); only this workout, not the library. */
export function updateDraftExercise(id: string, changes: Partial<Omit<WorkoutExercise, 'id'>>) {
  if (!draft) return;
  draft = { ...draft, exercises: draft.exercises.map((e) => (e.id === id ? { ...e, ...changes } : e)) };
  emit();
}

/** Drops the draft once the workout was sent. */
export function clearWorkoutDraft() {
  draft = null;
  emit();
}

export function useWorkoutDraft(): WorkoutDraft | null {
  return useSyncExternalStore(subscribe, getWorkoutDraft, getWorkoutDraft);
}
