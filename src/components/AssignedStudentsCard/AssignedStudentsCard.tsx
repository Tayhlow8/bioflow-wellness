import { useState } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { Avatar } from '@/components/Avatar';
import { Icon } from '@/components/Icon';
import { BORDER_WIDTH, FOCUS_RING_GAP, FocusRing, useKeyboardFocus } from '@/components/shared';
import { useTheme } from '@/theme';

// Figma: BioFlow › AssignedStudentsCard (component 863:2473, page Screens). Used in Detalhe do Treino.
// "Título" / "Detalhe" → title / detail. The avatars come from `students` (first 3, Avatar Medium
// stacked 8 over each other). surface-2, border/subtle, radius 12, padding 12, 12 between the parts.
// Pressed and keyboard focus follow the WorkoutCard (Figma has no such states for this card).
// No students (code-only): a surface-3 circle with the "users" icon in place of the avatars.

export type AssignedStudentsCardProps = {
  /** e.g. "12 alunos atribuídos". */
  title: string;
  /** e.g. "Disponível offline". */
  detail: string;
  /** Names of the assigned students. The first 3 become avatars. */
  students: readonly string[];
  /** Opens the list of students of the workout. Without it the card is a static view. */
  onPress?: () => void;
  testID?: string;
  /** Outer positioning only. The card fills the width of its parent. */
  style?: StyleProp<ViewStyle>;
};

// Geometry from Figma without a token.
const MAX_AVATARS = 3;
/** Each avatar covers 8px of the one before it (Figma gap -8). */
const AVATAR_OVERLAP = 8;
const AVATAR_SIZE = 32;
const EMPTY_ICON_SIZE = 16;
const CHEVRON_SIZE = 20;

export function AssignedStudentsCard({ title, detail, students, onPress, testID, style }: AssignedStudentsCardProps) {
  const { colors, spacing, radius, typography } = useTheme();
  const { focused, onFocus, onBlur } = useKeyboardFocus();
  const [pressing, setPressing] = useState(false);

  const shown = students.slice(0, MAX_AVATARS);

  const content = (
    <>
      {/* Decorative: the names are in the title. */}
      <View aria-hidden importantForAccessibility="no-hide-descendants" style={styles.avatars}>
        {shown.length > 0 ? (
          shown.map((name, i) => (
            <Avatar key={`${name}-${i}`} name={name} size="medium" stacked style={i > 0 ? styles.overlap : null} />
          ))
        ) : (
          <View style={[styles.emptyCircle, { borderRadius: radius.full, backgroundColor: colors.background.surface3 }]}>
            <Icon name="users" size={EMPTY_ICON_SIZE} color={colors.text.secondary} />
          </View>
        )}
      </View>
      <View style={[styles.texts, { gap: spacing[2] }]}>
        <Text numberOfLines={1} style={[typography.title.md, { color: colors.text.primary }]}>
          {title}
        </Text>
        <Text numberOfLines={1} style={[typography.body.sm, { color: colors.text.secondary }]}>
          {detail}
        </Text>
      </View>
      {onPress ? <Icon name="chevron-right" size={CHEVRON_SIZE} color={colors.text.secondary} /> : null}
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
      borderColor: pressing ? colors.accent.subtle : colors.border.subtle,
    },
  ];

  if (!onPress) {
    return (
      <View testID={testID} accessible accessibilityLabel={`${title}, ${detail}`} style={[cardStyle, style]}>
        {content}
      </View>
    );
  }

  return (
    <Pressable
      testID={testID}
      role="button"
      accessibilityLabel={`${title}, ${detail}`}
      accessibilityHint="Abre os alunos do treino"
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
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: BORDER_WIDTH,
  },
  avatars: {
    flexDirection: 'row',
  },
  overlap: {
    marginLeft: -AVATAR_OVERLAP,
  },
  emptyCircle: {
    width: AVATAR_SIZE,
    height: AVATAR_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  texts: {
    flex: 1,
    minWidth: 0,
  },
});
