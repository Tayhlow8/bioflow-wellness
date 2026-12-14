import { useRef } from 'react';
import { BottomSheet } from '@/components/BottomSheet';
import { ListGroup, ListRow } from '@/components/ListRow';

// Figma: "Treinador · Montar Treino · menu do exercício" (857:2307). Opened by the ⋯ of an ExerciseRow.
// Each action runs after the sheet finished closing, so the list changes in front of the trainer.

export type ExerciseMenuAction = 'edit' | 'moveUp' | 'moveDown' | 'remove';

type ExerciseMenuSheetProps = {
  visible: boolean;
  /** Exercise name, shown as the sheet title. */
  title: string;
  /** Disables "Mover para cima". */
  isFirst: boolean;
  /** Disables "Mover para baixo". */
  isLast: boolean;
  onClose: () => void;
  onAction: (action: ExerciseMenuAction) => void;
};

export function ExerciseMenuSheet({ visible, title, isFirst, isLast, onClose, onAction }: ExerciseMenuSheetProps) {
  const pending = useRef<ExerciseMenuAction | null>(null);

  const choose = (action: ExerciseMenuAction) => {
    pending.current = action;
    onClose();
  };

  const runPending = () => {
    const action = pending.current;
    pending.current = null;
    if (action) onAction(action);
  };

  return (
    <BottomSheet visible={visible} onClose={onClose} onDismissed={runPending} title={title} testID="exercise-menu">
      <ListGroup>
        <ListRow type="action" label="Editar séries e reps" onPress={() => choose('edit')} />
        <ListRow type="action" label="Mover para cima" disabled={isFirst} onPress={() => choose('moveUp')} />
        <ListRow type="action" label="Mover para baixo" disabled={isLast} onPress={() => choose('moveDown')} />
        <ListRow type="action" tone="danger" label="Remover do treino" onPress={() => choose('remove')} />
      </ListGroup>
    </BottomSheet>
  );
}
