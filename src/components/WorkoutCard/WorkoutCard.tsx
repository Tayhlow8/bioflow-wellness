import { useState } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { Badge } from '@/components/Badge';
import { Icon, type IconName } from '@/components/Icon';
import { BORDER_WIDTH, FOCUS_RING_GAP, FocusRing, useKeyboardFocus } from '@/components/shared';
import { useTheme } from '@/theme';

// Figma: BioFlow › WorkoutCard (component set 832:2259, page Screens).
// Figma "Status" → status: Publicado = 'published' (Badge Success/Fill), Rascunho = 'draft' (Badge Neutral/Border).
// "Título" / "Exercícios" / "Duração" / "Atribuídos" → title / exercises / durationMinutes / assignedCount;
// the texts are built here so plurals stay right.
// Pressed and keyboard focus follow the Pillar Card (Figma has no such states for this card).

export type WorkoutStatus = 'published' | 'draft';

export type WorkoutCardProps = {
  title: string;
  /** Number of exercises in the workout. */
  exercises: number;
  durationMinutes: number;
  /** Students the workout is assigned to. 0 shows "Ainda não atribuído". */
  assignedCount: number;
  status?: WorkoutStatus;
  /** Opens the workout detail. Without it the card is a static view. */
  onPress?: () => void;
  testID?: string;
  /** Outer positioning only. The card fills the width of its parent. */
  style?: StyleProp<ViewStyle>;
};

// Geometry from Figma without a token.
const META_ICON_SIZE = 16;
const CHEVRON_SIZE = 20;
const DIVIDER_HEIGHT = 1;

const STATUS = {
  published: { label: 'Publicado', color: 'success', variant: 'fill' },
  draft: { label: 'Rascunho', color: 'neutral', variant: 'border' },
} as const;

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export function WorkoutCard({
  title,
  exercises,
  durationMinutes,
  assignedCount,
  status = 'published',
  onPress,
  testID,
  style,
}: WorkoutCardProps) {
  const { colors, spacing, radius, typography } = useTheme();
  const { focused, onFocus, onBlur } = useKeyboardFocus();
  const [pressing, setPressing] = useState(false);

  const s = STATUS[status];
  const exercisesLabel = plural(exercises, 'exercício', 'exercícios');
  const durationLabel = `${durationMinutes} min`;
  const assignedLabel =
    assignedCount === 0 ? 'Ainda não atribuído' : plural(assignedCount, 'aluno atribuído', 'alunos atribuídos');

  const meta = (icon: IconName, label: string) => (
    <View style={[styles.metaItem, { gap: spacing[4] }]}>
      <Icon name={icon} size={META_ICON_SIZE} color={colors.text.secondary} />
      <Text style={[typography.body.sm, { color: colors.text.secondary }]}>{label}</Text>
    </View>
  );

  const content = (
    <>
      <View style={[styles.row, { gap: spacing[8] }]}>
        <Text numberOfLines={2} style={[styles.grow, typography.title.md, { color: colors.text.primary }]}>
          {title}
        </Text>
        <Badge label={s.label} color={s.color} variant={s.variant} size="small" />
      </View>
      <View style={[styles.metaRow, { gap: spacing[12] }]}>
        {meta('dumbbell', exercisesLabel)}
        {meta('clock', durationLabel)}
      </View>
      <View style={[styles.divider, { backgroundColor: colors.border.subtle }]} />
      <View style={[styles.row, { gap: spacing[8] }]}>
        <Text style={[styles.grow, typography.body.sm, { color: colors.text.secondary }]}>{assignedLabel}</Text>
        {onPress ? <Icon name="chevron-right" size={CHEVRON_SIZE} color={colors.text.secondary} /> : null}
      </View>
      <FocusRing
        visible={focused}
        controlBorderWidth={BORDER_WIDTH}
        borderRadius={radius[12] + BORDER_WIDTH + FOCUS_RING_GAP + 2}
      />
    </>
  );

  const cardStyle = [
    styles.card,
    {
      gap: spacing[8],
      padding: spacing[12] - BORDER_WIDTH,
      borderRadius: radius[12],
      backgroundColor: pressing ? colors.background.surface3 : colors.background.surface2,
      borderColor: pressing ? colors.accent.subtle : colors.border.subtle,
    },
  ];

  if (!onPress) {
    return (
      <View testID={testID} style={[cardStyle, style]}>
        {content}
      </View>
    );
  }

  return (
    <Pressable
      testID={testID}
      role="button"
      accessibilityLabel={`${title}, ${s.label}, ${exercisesLabel}, ${durationLabel}, ${assignedLabel}`}
      accessibilityHint="Abre o treino"
      onPress={onPress}
      onPressIn={() => setPressing(true)}
      onPressOut={() => setPressing(false)}
      onFocus={onFocus}
      onBlur={onBlur}
      style={[cardStyle, style]}
    >
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    alignSelf: 'stretch',
    borderWidth: BORDER_WIDTH,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  grow: {
    flex: 1,
    minWidth: 0,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  divider: {
    height: DIVIDER_HEIGHT,
  },
});
