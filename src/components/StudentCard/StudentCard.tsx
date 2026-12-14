import { useState } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import type { ImageProps } from 'expo-image';
import { Avatar } from '@/components/Avatar';
import { Badge } from '@/components/Badge';
import { Icon } from '@/components/Icon';
import { ProgressBar } from '@/components/ProgressBar';
import { BORDER_WIDTH, FOCUS_RING_GAP, FocusRing, useKeyboardFocus } from '@/components/shared';
import type { StudentStatus } from '@/data/sampleTrainer';
import { useTheme } from '@/theme';

// Figma: BioFlow › StudentCard (component set 872:2560, page Screens). Used in S5 Alunos.
// Figma "Status" → status: Ativo = 'active' (Badge Success/Fill "Ativo" + Progress Bar "Esta semana"),
// Pendente = 'pending' (Badge Warning/Fill "Pendente", no bar). "Nome" / "Detalhe" → name / detail.
// Avatar Large (initials, or the photo when there is one). surface-2, border/subtle, radius 12,
// padding 12, 12 between the parts. Pressed and keyboard focus follow the WorkoutCard.
// Figma "Ação": Nenhuma = default; Selecionar / Selecionado = selection (Enviar Treino): no badge,
// chevron or bar, a check circle at the right and an accent border when selected, like ExerciseRow.

export type StudentCardSelection = 'unselected' | 'selected';

export type StudentCardProps = {
  name: string;
  /** Current workout (active) or "Convite enviado" (pending). */
  detail: string;
  status?: StudentStatus;
  /** Share of this week's sessions done, from 0 to 1. Shown only for active students. */
  weekProgress?: number;
  photo?: ImageProps['source'];
  /** Picking students (Enviar Treino): the card is a checkbox; pass onPress to toggle. */
  selection?: StudentCardSelection;
  /** Opens the student (or toggles it, with `selection`). Without it the card is a static view. */
  onPress?: () => void;
  testID?: string;
  /** Outer positioning only. The card fills the width of its parent. */
  style?: StyleProp<ViewStyle>;
};

// Geometry from Figma without a token.
const CHEVRON_SIZE = 20;
const CHECK_SIZE = 20;
const CHECK_ICON_SIZE = 14;
const CHECK_BORDER_WIDTH = 1.5;

const STATUS = {
  active: { label: 'Ativo', color: 'success' },
  pending: { label: 'Pendente', color: 'warning' },
} as const;

export function StudentCard({
  name,
  detail,
  status = 'active',
  weekProgress = 0,
  photo,
  selection,
  onPress,
  testID,
  style,
}: StudentCardProps) {
  const { colors, spacing, radius, typography } = useTheme();
  const { focused, onFocus, onBlur } = useKeyboardFocus();
  const [pressing, setPressing] = useState(false);

  const s = STATUS[status];
  const choosing = selection !== undefined;
  const selected = selection === 'selected';
  const showBar = status === 'active' && !choosing;
  const percent = Math.round(Math.min(Math.max(weekProgress, 0), 1) * 100);
  const a11yLabel = choosing
    ? `${name}, ${detail}`
    : `${name}, ${s.label}, ${detail}${showBar ? `, ${percent}% da semana` : ''}`;

  const content = (
    <>
      <View style={[styles.row, { gap: spacing[12] }]}>
        <Avatar name={name} photo={photo} size="large" />
        <View style={[styles.texts, { gap: spacing[2] }]}>
          <Text numberOfLines={1} style={[typography.title.md, { color: colors.text.primary }]}>
            {name}
          </Text>
          <Text numberOfLines={1} style={[typography.body.sm, { color: colors.text.secondary }]}>
            {detail}
          </Text>
        </View>
        {choosing ? (
          <View
            style={[
              styles.check,
              { borderRadius: radius.full },
              selected
                ? { backgroundColor: colors.accent.default }
                : { borderWidth: CHECK_BORDER_WIDTH, borderColor: colors.border.default },
            ]}
          >
            {selected ? <Icon name="check" size={CHECK_ICON_SIZE} color={colors.text.onAccent} /> : null}
          </View>
        ) : (
          <>
            <Badge label={s.label} color={s.color} variant="fill" size="small" style={styles.badge} />
            {onPress ? <Icon name="chevron-right" size={CHEVRON_SIZE} color={colors.text.secondary} /> : null}
          </>
        )}
      </View>
      {showBar ? <ProgressBar label="Esta semana" value={weekProgress} onCard /> : null}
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
      gap: spacing[12],
      padding: spacing[12] - BORDER_WIDTH,
      borderRadius: radius[12],
      backgroundColor: pressing ? colors.background.surface3 : colors.background.surface2,
      borderColor: selected ? colors.accent.default : pressing ? colors.accent.subtle : colors.border.subtle,
    },
  ];

  if (!onPress) {
    return (
      <View testID={testID} accessible accessibilityLabel={a11yLabel} style={[cardStyle, style]}>
        {content}
      </View>
    );
  }

  return (
    <Pressable
      testID={testID}
      role={choosing ? 'checkbox' : 'button'}
      aria-checked={choosing ? selected : undefined}
      accessibilityLabel={a11yLabel}
      accessibilityHint={choosing ? undefined : 'Abre o aluno'}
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
  },
  texts: {
    flex: 1,
    minWidth: 0,
  },
  // Badge defaults to the top; in this row Figma centers it with the avatar.
  badge: {
    alignSelf: 'center',
  },
  check: {
    width: CHECK_SIZE,
    height: CHECK_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
