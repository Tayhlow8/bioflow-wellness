import { useState } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { Badge } from '@/components/Badge';
import { Icon } from '@/components/Icon';
import { BORDER_WIDTH, FocusRing, useKeyboardFocus } from '@/components/shared';
import { useTheme } from '@/theme';

// Figma: BioFlow › ExerciseRow (component set 836:2230, page Screens).
// Figma "Vídeo" → hasVideo: Com vídeo (Badge Success "Vídeo") / Sem vídeo (Badge Warning "Sem vídeo").
// "Título" / "Detalhe" → title / detail. "Ação": Menu = onMenuPress (⋯); Selecionar / Selecionado /
// No treino = selection (library picker: check circle, accent border when selected, "No treino" badge).

export type ExerciseRowSelection = 'unselected' | 'selected' | 'inWorkout';

export type ExerciseRowProps = {
  title: string;
  /** e.g. "4 séries · 10 reps · 60s desc.". */
  detail: string;
  /** false = exercise created to record the video later. */
  hasVideo?: boolean;
  /** Opens the exercise. Without it the row is a static view. */
  onPress?: () => void;
  /** Edit / remove menu (⋯). */
  onMenuPress?: () => void;
  /**
   * Library picker. 'unselected' / 'selected': the row is a checkbox (pass onPress to toggle).
   * 'inWorkout': already in the workout, shows "No treino" and can't be chosen (no onPress).
   */
  selection?: ExerciseRowSelection;
  testID?: string;
  /** Outer positioning only. The row fills the width of its parent. */
  style?: StyleProp<ViewStyle>;
};

// Geometry from Figma without a token.
const THUMB_SIZE = 52;
const PLAY_SIZE = 24;
const MENU_SIZE = 20;
// Grows the 20px menu icon to a 44px touch target.
const MENU_HIT_SLOP = (44 - MENU_SIZE) / 2;
const CHECK_SIZE = 20;
const CHECK_ICON_SIZE = 14;
const CHECK_BORDER_WIDTH = 1.5;
/** Figma "No treino": photo and texts at 40%. */
const IN_WORKOUT_OPACITY = 0.4;

export function ExerciseRow({
  title,
  detail,
  hasVideo = true,
  onPress,
  onMenuPress,
  selection,
  testID,
  style,
}: ExerciseRowProps) {
  const { colors, spacing, radius, typography } = useTheme();
  const rowFocus = useKeyboardFocus();
  const menuFocus = useKeyboardFocus();
  const [pressing, setPressing] = useState(false);

  const videoLabel = hasVideo ? 'Vídeo' : 'Sem vídeo';
  const choosing = selection === 'unselected' || selection === 'selected';
  const selected = selection === 'selected';
  const inWorkout = selection === 'inWorkout';
  const a11yLabel = `${title}, ${detail}, ${hasVideo ? 'com vídeo' : 'sem vídeo'}${inWorkout ? ', já está no treino' : ''}`;
  const dimmed = inWorkout ? { opacity: IN_WORKOUT_OPACITY } : null;

  const content = (
    <>
      <View style={[styles.thumb, { borderRadius: radius[8], backgroundColor: colors.background.surface3 }, dimmed]}>
        <Icon name="play" size={PLAY_SIZE} color={colors.accent.default} />
      </View>
      <View style={[styles.texts, { gap: spacing[4] }, dimmed]}>
        <Text numberOfLines={1} style={[typography.title.md, { color: colors.text.primary }]}>
          {title}
        </Text>
        <Text numberOfLines={1} style={[typography.body.sm, { color: colors.text.secondary }]}>
          {detail}
        </Text>
      </View>
      <View style={[styles.right, { gap: spacing[8] }]}>
        {inWorkout ? (
          <Badge label="No treino" color="neutral" variant="border" size="small" />
        ) : (
          <Badge label={videoLabel} color={hasVideo ? 'success' : 'warning'} variant="fill" size="small" />
        )}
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
        ) : null}
        {onMenuPress && !selection ? (
          <Pressable
            role="button"
            accessibilityLabel={`Mais opções para ${title}`}
            onPress={onMenuPress}
            onFocus={menuFocus.onFocus}
            onBlur={menuFocus.onBlur}
            hitSlop={MENU_HIT_SLOP}
            style={({ pressed }) => [styles.menu, { opacity: pressed ? 0.6 : 1 }]}
          >
            <Icon name="more-horizontal" size={MENU_SIZE} color={colors.text.secondary} />
            <FocusRing visible={menuFocus.focused} controlBorderWidth={0} />
          </Pressable>
        ) : null}
      </View>
    </>
  );

  const rowStyle = [
    styles.root,
    {
      gap: spacing[12],
      padding: spacing[12] - BORDER_WIDTH,
      borderRadius: radius[12],
      // Code-only: pressed like the Pillar Card (Figma has no pressed state here).
      backgroundColor: pressing ? colors.background.surface3 : colors.background.surface2,
      borderColor: selected ? colors.accent.default : pressing ? colors.accent.subtle : colors.border.subtle,
    },
  ];

  if (!onPress) {
    return (
      <View
        testID={testID}
        accessible={!onMenuPress}
        aria-disabled={inWorkout || undefined}
        accessibilityLabel={a11yLabel}
        style={[rowStyle, style]}
      >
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
      onPress={onPress}
      onPressIn={() => setPressing(true)}
      onPressOut={() => setPressing(false)}
      onFocus={rowFocus.onFocus}
      onBlur={rowFocus.onBlur}
      style={[rowStyle, style]}
    >
      {content}
      <FocusRing visible={rowFocus.focused} controlBorderWidth={BORDER_WIDTH} borderRadius={radius[12] + 6} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: BORDER_WIDTH,
  },
  thumb: {
    width: THUMB_SIZE,
    height: THUMB_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  texts: {
    flex: 1,
    minWidth: 0,
  },
  right: {
    alignItems: 'flex-end',
  },
  check: {
    width: CHECK_SIZE,
    height: CHECK_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menu: {
    width: MENU_SIZE,
    height: MENU_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
