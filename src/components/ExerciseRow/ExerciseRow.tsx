import { useState } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { Badge } from '@/components/Badge';
import { Icon } from '@/components/Icon';
import { BORDER_WIDTH, FocusRing, useKeyboardFocus } from '@/components/shared';
import { useTheme } from '@/theme';

// Figma: BioFlow › ExerciseRow (component set 836:2230, page Screens).
// Figma "Vídeo" → hasVideo: Com vídeo (Badge Success "Vídeo") / Sem vídeo (Badge Warning "Sem vídeo").
// "Título" / "Detalhe" → title / detail. The ⋯ menu shows when onMenuPress is set.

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

export function ExerciseRow({
  title,
  detail,
  hasVideo = true,
  onPress,
  onMenuPress,
  testID,
  style,
}: ExerciseRowProps) {
  const { colors, spacing, radius, typography } = useTheme();
  const rowFocus = useKeyboardFocus();
  const menuFocus = useKeyboardFocus();
  const [pressing, setPressing] = useState(false);

  const videoLabel = hasVideo ? 'Vídeo' : 'Sem vídeo';

  const content = (
    <>
      <View style={[styles.thumb, { borderRadius: radius[8], backgroundColor: colors.background.surface3 }]}>
        <Icon name="play" size={PLAY_SIZE} color={colors.accent.default} />
      </View>
      <View style={[styles.texts, { gap: spacing[4] }]}>
        <Text numberOfLines={1} style={[typography.title.md, { color: colors.text.primary }]}>
          {title}
        </Text>
        <Text numberOfLines={1} style={[typography.body.sm, { color: colors.text.secondary }]}>
          {detail}
        </Text>
      </View>
      <View style={[styles.right, { gap: spacing[8] }]}>
        <Badge label={videoLabel} color={hasVideo ? 'success' : 'warning'} variant="fill" size="small" />
        {onMenuPress ? (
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
      borderColor: pressing ? colors.accent.subtle : colors.border.subtle,
    },
  ];

  if (!onPress) {
    return (
      <View
        testID={testID}
        accessible={!onMenuPress}
        accessibilityLabel={`${title}, ${detail}, ${hasVideo ? 'com vídeo' : 'sem vídeo'}`}
        style={[rowStyle, style]}
      >
        {content}
      </View>
    );
  }

  return (
    <Pressable
      testID={testID}
      role="button"
      accessibilityLabel={`${title}, ${detail}, ${hasVideo ? 'com vídeo' : 'sem vídeo'}`}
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
  menu: {
    width: MENU_SIZE,
    height: MENU_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
