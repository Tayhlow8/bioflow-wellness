import { useRef } from 'react';
import { BottomSheet } from '@/components/BottomSheet';
import { ListGroup, ListRow } from '@/components/ListRow';

// Figma: "Treinador · Biblioteca · menu do exercício" (877:3174). Opened by the ⋯ of an ExerciseRow
// in the Biblioteca tab. "Gravar vídeo" reads "Regravar vídeo" when the exercise already has one.
// Each action runs after the sheet finished closing.

export type LibraryExerciseAction = 'edit' | 'video' | 'remove';

type LibraryExerciseMenuSheetProps = {
  visible: boolean;
  /** Exercise name, shown as the sheet title. */
  title: string;
  hasVideo: boolean;
  onClose: () => void;
  onAction: (action: LibraryExerciseAction) => void;
};

export function LibraryExerciseMenuSheet({ visible, title, hasVideo, onClose, onAction }: LibraryExerciseMenuSheetProps) {
  const pending = useRef<LibraryExerciseAction | null>(null);

  const choose = (action: LibraryExerciseAction) => {
    pending.current = action;
    onClose();
  };

  const runPending = () => {
    const action = pending.current;
    pending.current = null;
    if (action) onAction(action);
  };

  return (
    <BottomSheet visible={visible} onClose={onClose} onDismissed={runPending} title={title} testID="library-menu">
      <ListGroup>
        <ListRow type="action" label="Editar exercício" onPress={() => choose('edit')} />
        <ListRow type="action" label={hasVideo ? 'Regravar vídeo' : 'Gravar vídeo'} onPress={() => choose('video')} />
        <ListRow type="action" tone="danger" label="Remover da biblioteca" onPress={() => choose('remove')} />
      </ListGroup>
    </BottomSheet>
  );
}
