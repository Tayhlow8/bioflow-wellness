import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { BottomSheet } from '@/components/BottomSheet';
import { Button } from '@/components/Button';
import { FormSection } from '@/components/FormSection';
import { Stepper } from '@/components/Stepper';
import type { WorkoutExercise } from '@/data/sampleTrainer';
import {
  DEFAULT_REST_SECONDS,
  EXERCISE_LIMITS,
  formatReps,
  formatRest,
  formatSets,
} from '@/data/workoutOptions';
import { useTheme } from '@/theme';

// Figma: "Treinador · Montar Treino · editar séries e reps" (879:2832). Opened by "Editar séries e reps"
// in the ⋯ menu of Montar Treino. Steppers for séries, reps and descanso (same limits as Novo
// Exercício) and "Salvar". The change applies only to this workout, not to the library default.

export type ExerciseValues = Pick<WorkoutExercise, 'sets' | 'reps' | 'restSeconds'>;

type EditExerciseSheetProps = {
  visible: boolean;
  /** The exercise being edited; its values fill the Steppers each time the sheet opens. */
  exercise: WorkoutExercise | undefined;
  onClose: () => void;
  onSave: (values: ExerciseValues) => void;
};

export function EditExerciseSheet({ visible, exercise, onClose, onSave }: EditExerciseSheetProps) {
  const { spacing } = useTheme();
  const [sets, setSets] = useState(3);
  const [reps, setReps] = useState(10);
  const [rest, setRest] = useState(DEFAULT_REST_SECONDS);

  useEffect(() => {
    if (visible && exercise) {
      setSets(exercise.sets);
      setReps(exercise.reps);
      setRest(exercise.restSeconds ?? DEFAULT_REST_SECONDS);
    }
  }, [visible, exercise]);

  const save = () => {
    onSave({ sets, reps, restSeconds: rest });
    onClose();
  };

  return (
    <BottomSheet visible={visible} onClose={onClose} title={exercise?.title ?? ''} testID="edit-exercise">
      <View style={{ gap: spacing[16] }}>
        <FormSection label="SÉRIES">
          <Stepper label="Séries" value={sets} onValueChange={setSets} {...EXERCISE_LIMITS.sets} format={formatSets} />
        </FormSection>
        <FormSection label="REPS">
          <Stepper label="Repetições" value={reps} onValueChange={setReps} {...EXERCISE_LIMITS.reps} format={formatReps} />
        </FormSection>
        <FormSection label="DESCANSO">
          <Stepper label="Descanso" value={rest} onValueChange={setRest} {...EXERCISE_LIMITS.rest} format={formatRest} />
        </FormSection>
      </View>
      <Button label="Salvar" fullWidth onPress={save} testID="edit-exercise-save" />
    </BottomSheet>
  );
}
