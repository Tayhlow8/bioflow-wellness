import { useSyncExternalStore } from 'react';
import { SAMPLE_LIBRARY, type WorkoutExercise } from '@/data/sampleTrainer';
import { normalizeText } from '@/data/text';

// The trainer's exercise library (Biblioteca tab, Adicionar exercícios, Novo Exercício).
// Starts from the sample library and lives in memory only until it is saved to Supabase.

let library: readonly WorkoutExercise[] = SAMPLE_LIBRARY;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getExerciseLibrary(): readonly WorkoutExercise[] {
  return library;
}

export function useExerciseLibrary(): readonly WorkoutExercise[] {
  return useSyncExternalStore(subscribe, getExerciseLibrary, getExerciseLibrary);
}

/** The library exercise with this name, ignoring case and accents (and the one being edited, `exceptId`). */
export function findLibraryExerciseByName(name: string, exceptId?: string): WorkoutExercise | undefined {
  const key = normalizeText(name);
  return key ? library.find((e) => e.id !== exceptId && normalizeText(e.title) === key) : undefined;
}

function uniqueId(title: string): string {
  const base = normalizeText(title).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'exercicio';
  let id = base;
  for (let n = 2; library.some((e) => e.id === id); n++) id = `${base}-${n}`;
  return id;
}

/** Saves a new exercise in the library (kept in alphabetical order) and returns it with its id. */
export function addLibraryExercise(exercise: Omit<WorkoutExercise, 'id'>): WorkoutExercise {
  const created: WorkoutExercise = { ...exercise, id: uniqueId(exercise.title) };
  library = [...library, created].sort((a, b) => a.title.localeCompare(b.title, 'pt-BR'));
  listeners.forEach((listener) => listener());
  return created;
}

/** Changes a library exercise (Editar exercício). Workouts already built keep their own copy. */
export function updateLibraryExercise(id: string, changes: Partial<Omit<WorkoutExercise, 'id'>>) {
  library = library
    .map((e) => (e.id === id ? { ...e, ...changes } : e))
    .sort((a, b) => a.title.localeCompare(b.title, 'pt-BR'));
  listeners.forEach((listener) => listener());
}

/** Takes an exercise out of the library. Workouts that already use it keep their own copy. */
export function removeLibraryExercise(id: string) {
  library = library.filter((e) => e.id !== id);
  listeners.forEach((listener) => listener());
}
