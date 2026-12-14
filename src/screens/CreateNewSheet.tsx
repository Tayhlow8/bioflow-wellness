import { useRef } from 'react';
import { router } from 'expo-router';
import { BottomSheet } from '@/components/BottomSheet';
import { SheetOption } from '@/components/SheetOption';
import type { IconName } from '@/components/Icon';

// Figma: "Criar novo (sheet)" (713:1607). Opened by "Criar novo" on the trainer home (S4).
// "Nova prescrição de treino" opens Novo Treino (setup); the others are not built yet and open
// the "em breve" placeholder.

type CreateNewSheetProps = {
  visible: boolean;
  onClose: () => void;
};

type Option = {
  icon: IconName;
  title: string;
  subtitle: string;
  /** Screen to open. Without it, the placeholder opens with `destination` as its title. */
  route?: '/novo-treino';
  /** Name shown on the placeholder screen until the destination exists. */
  destination: string;
  testID: string;
};

const OPTIONS: Option[] = [
  {
    icon: 'dumbbell',
    title: 'Nova prescrição de treino',
    subtitle: 'Monte e envie um treino para seus alunos',
    route: '/novo-treino',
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
  const pending = useRef<Option | null>(null);

  const choose = (option: Option) => {
    pending.current = option;
    onClose();
  };

  const openPending = () => {
    const option = pending.current;
    pending.current = null;
    if (!option) return;
    if (option.route) {
      router.push(option.route);
    } else {
      router.push({ pathname: '/em-breve', params: { titulo: option.destination } });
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
          onPress={() => choose(option)}
          testID={option.testID}
        />
      ))}
    </BottomSheet>
  );
}
