import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Button } from '@/components/Button';
import { HintBanner } from '@/components/HintBanner';
import { RootHeader } from '@/components/RootHeader';
import { SlotChip } from '@/components/SlotChip';
import { StatCard } from '@/components/StatCard';
import { WorkoutCard, type WorkoutStatus } from '@/components/WorkoutCard';
import { SAMPLE_TRAINER_SUMMARY } from '@/data/sampleTrainer';
import { CreateNewSheet } from '@/screens/CreateNewSheet';
import { useWorkouts } from '@/state/workouts';
import { useTheme } from '@/theme';

// Figma: "Treinador · S4 Meus Treinos" (535:621). Trainer home tab "Início".
// Workouts come from src/state/workouts.ts (sample data plus what was sent in Enviar Treino) and
// the summary from src/data/sampleTrainer.ts, until the Supabase queries exist; loading and
// error states come with them. The filter empty state is handled here.

type Filter = 'all' | WorkoutStatus;

const FILTERS: { key: Filter; label: string }[] = [
  { key: 'all', label: 'Todos' },
  { key: 'published', label: 'Publicados' },
  { key: 'draft', label: 'Rascunhos' },
];

const EMPTY_MESSAGE: Record<Filter, string> = {
  all: 'Você ainda não criou treinos. Toque em "Criar novo" para começar.',
  published: 'Nenhum treino publicado ainda.',
  draft: 'Nenhum rascunho. Treinos salvos sem publicar aparecem aqui.',
};

// Destinations not built in code yet open the "em breve" placeholder.
function openComingSoon(title: string) {
  router.push({ pathname: '/em-breve', params: { titulo: title } });
}

export default function TrainerHomeScreen() {
  const { colors, spacing, typography } = useTheme();
  const [filter, setFilter] = useState<Filter>('all');
  const [createOpen, setCreateOpen] = useState(false);
  const summary = SAMPLE_TRAINER_SUMMARY;
  const allWorkouts = useWorkouts();

  const workouts = useMemo(
    () => (filter === 'all' ? allWorkouts : allWorkouts.filter((w) => w.status === filter)),
    [allWorkouts, filter],
  );

  return (
    <SafeAreaView edges={['top']} style={[styles.screen, { backgroundColor: colors.background.canvas }]}>
      <RootHeader title="Início" onNotificationsPress={() => openComingSoon('Notificações')} />
      <View style={[styles.divider, { backgroundColor: colors.border.subtle }]} />
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: spacing[16], paddingVertical: spacing[16], gap: spacing[16] }}
      >
        <View style={{ gap: spacing[4] }}>
          <Text role="heading" style={[typography.heading.lg, { color: colors.text.primary }]}>
            Olá, {summary.trainerName}
          </Text>
          <Text style={[typography.body.sm, { color: colors.text.secondary }]}>
            Você tem {summary.students} alunos e {summary.activeWorkouts} treinos ativos
          </Text>
        </View>

        <View style={[styles.row, { gap: spacing[8] }]}>
          <StatCard value={summary.workouts} label="Treinos" style={styles.grow} />
          <StatCard value={summary.students} label="Alunos" style={styles.grow} />
          <StatCard value={summary.published} label="Publicados" style={styles.grow} />
        </View>

        <Button
          label="Criar novo"
          icon="plus"
          size="large"
          fullWidth
          onPress={() => setCreateOpen(true)}
          testID="create-new-button"
        />

        <View role="radiogroup" accessibilityLabel="Filtrar treinos" style={[styles.row, { gap: spacing[8] }]}>
          {FILTERS.map((f) => (
            <SlotChip key={f.key} label={f.label} selected={filter === f.key} onPress={() => setFilter(f.key)} />
          ))}
        </View>

        <Text style={[typography.label.sm, { color: colors.text.secondary }]}>SEUS TREINOS</Text>

        {workouts.length === 0 ? (
          <HintBanner message={EMPTY_MESSAGE[filter]} />
        ) : (
          workouts.map((w) => (
            <WorkoutCard
              key={w.id}
              title={w.title}
              exercises={w.exercises}
              durationMinutes={w.durationMinutes}
              assignedCount={w.assignedCount}
              status={w.status}
              onPress={() => router.push({ pathname: '/treino/[id]', params: { id: w.id } })}
            />
          ))
        )}
      </ScrollView>
      <CreateNewSheet visible={createOpen} onClose={() => setCreateOpen(false)} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  divider: { height: 1 },
  row: { flexDirection: 'row' },
  grow: { flex: 1 },
});
