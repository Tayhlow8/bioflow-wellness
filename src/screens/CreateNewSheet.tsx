import { useRef } from 'react';
import { router } from 'expo-router';
import { BottomSheet } from '@/components/BottomSheet';
import { SheetOption } from '@/components/SheetOption';
import type { IconName } from '@/components/Icon';

// Figma: "Criar novo (sheet)" (713:1607). Opened by "Criar novo" on the trainer home (S4).
// Destinations not built in code yet open the "em breve" placeholder.

type CreateNewSheetProps = {
  visible: boolean;
  onClose: () => void;
};

type Option = {
  icon: IconName;
  title: string;
  subtitle: string;
  /** Name shown on the placeholder screen until the destination exists. */
  destination: string;
  testID: string;
};

const OPTIONS: Option[] = [
  {
    icon: 'dumbbell',
    title: 'Nova prescrição de treino',
    subtitle: 'Monte e envie um treino para seus alunos',
    destination: 'Novo treino',
    testID: 'create-new-workout',
  },
  {
    icon: 'utensils',
    title: 'Nova dieta',
    subtitle: 'Crie um plano alimentar personalizado',
    destination: 'Nova dieta',
    testID: 'create-new-diet',
  },
  {
    icon: 'calendar',
    title: 'Agendar consulta',
    subtitle: 'Marque um horário com um aluno',
    destination: 'Agendar consulta',
    testID: 'create-new-appointment',
  },
];

export function CreateNewSheet({ visible, onClose }: CreateNewSheetProps) {
  // The choice is opened only after the sheet finished closing, so both never animate at once.
  const pendingDestination = useRef<string | null>(null);

  const choose = (destination: string) => {
    pendingDestination.current = destination;
    onClose();
  };

  const openPending = () => {
    const destination = pendingDestination.current;
    pendingDestination.current = null;
    if (destination) {
      router.push({ pathname: '/em-breve', params: { titulo: destination } });
    }
  };

  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      onDismissed={openPending}
      title="Criar novo"
      testID="create-new-sheet"
    >
      {OPTIONS.map((option) => (
        <SheetOption
          key={option.testID}
          icon={option.icon}
          title={option.title}
          subtitle={option.subtitle}
          onPress={() => choose(option.destination)}
          testID={option.testID}
        />
      ))}
    </BottomSheet>
  );
}
