import { useState } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { Image, type ImageProps } from 'expo-image';
import { Badge } from '@/components/Badge';
import { Icon } from '@/components/Icon';
import { BORDER_WIDTH, DISABLED_OPACITY, FOCUS_RING_GAP, FocusRing, useKeyboardFocus } from '@/components/shared';
import { useTheme } from '@/theme';

// Figma: BioFlow › Pillar Card (component set 136:468).
// Figma "State" → state (Default / Hover / Pressed / Focus / Disabled). Hover, Pressed and Focus
// can also be forced with `state` for previews; in the app they come from touch and keyboard.
// Thumbnail: solid border, same as Exercise Card. Chevron: 20px (same as List Row).
// Focus: 2px accent ring drawn over the card (FocusRing), so focusing never shifts the layout.

export type PillarCardState = 'default' | 'hover' | 'pressed' | 'focus' | 'disabled';

export type PillarCardProps = {
  title: string;
  /** e.g. "Seu plano desta semana · 3 de 9 concluídos". */
  subtitle: string;
  /** Status badge text. Figma: "Em andamento". */
  statusLabel?: string;
  /** Shows the status badge (Figma: showStatusBadge). */
  showStatusBadge?: boolean;
  /** Shows the trailing chevron (Figma: showChevron). */
  showChevron?: boolean;
  thumbnail?: ImageProps['source'];
  /** Without onPress the card is a static view. With it, the card is a button. */
  onPress?: () => void;
  /** Forces a visual state. Default follows touch and keyboard. */
  state?: PillarCardState;
  testID?: string;
  /** Outer positioning only. The card fills the width of its parent. */
  style?: StyleProp<ViewStyle>;
};

// Geometry from Figma without a token.
const THUMB_WIDTH = 120;
const THUMB_BORDER_WIDTH = 1.5;
const CHEVRON_SIZE = 20;

export function PillarCard(props: PillarCardProps) {
  const {
    title,
    subtitle,
    statusLabel = 'Em andamento',
    showStatusBadge = true,
    showChevron = true,
    thumbnail,
    onPress,
    state = 'default',
    testID,
    style,
  } = props;
  const { colors, spacing, radius, typography } = useTheme();
  const { focused, onFocus, onBlur } = useKeyboardFocus();
  const [pressing, setPressing] = useState(false);

  const disabled = state === 'disabled';
  const interactive = onPress !== undefined && !disabled;
  // Visual state: a forced state wins, otherwise follow the live press / focus.
  const visual: PillarCardState = disabled
    ? 'disabled'
    : state !== 'default'
      ? state
      : pressing
        ? 'pressed'
        : 'default';
  const showRing = (state === 'focus' || (interactive && focused)) && !disabled;

  const background =
    visual === 'hover' || visual === 'pressed' ? colors.background.surface3 : colors.background.surface2;
  const borderColor =
    visual === 'pressed'
      ? colors.accent.subtle
      : visual === 'hover'
        ? colors.border.default
        : colors.border.subtle;

  const body = (
    <View style={[styles.row, { gap: spacing[12] }]}>
      <View
        style={[
          styles.thumb,
          { borderRadius: radius[8], backgroundColor: colors.background.surface3 },
        ]}
      >
        {thumbnail ? <Image source={thumbnail} style={styles.fill} contentFit="cover" /> : null}
        <View
          style={[
            styles.fill,
            styles.thumbBorder,
            { borderRadius: radius[8], borderColor: colors.border.default },
          ]}
        />
      </View>
      <View style={[styles.textColumn, { gap: spacing[8] }]}>
        <View style={[styles.texts, { gap: spacing[4] }]}>
          <Text numberOfLines={2} style={[typography.heading.lg, { color: colors.text.primary }]}>
            {title}
          </Text>
          <Text style={[typography.body.sm, { color: colors.text.secondary }]}>{subtitle}</Text>
        </View>
        {showStatusBadge ? (
          <Badge
            label={statusLabel}
            color={disabled ? 'neutral' : 'accent'}
            variant={disabled ? 'border' : 'fill'}
          />
        ) : null}
      </View>
      {showChevron ? (
        <Icon name="chevron-right" size={CHEVRON_SIZE} color={colors.accent.default} />
      ) : null}
    </View>
  );

  const cardStyle = [
    styles.card,
    {
      padding: spacing[12] - BORDER_WIDTH,
      borderWidth: BORDER_WIDTH,
      borderRadius: radius[12],
      borderColor,
      backgroundColor: background,
      opacity: disabled ? DISABLED_OPACITY.secondary : 1,
    },
  ];

  const content = (
    <>
      {body}
      <FocusRing
        visible={showRing}
        controlBorderWidth={BORDER_WIDTH}
        borderRadius={radius[12] + BORDER_WIDTH + FOCUS_RING_GAP + 2}
      />
    </>
  );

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
      accessibilityLabel={`${title}, ${subtitle}${showStatusBadge ? `, ${statusLabel}` : ''}`}
      accessibilityState={{ disabled }}
      disabled={disabled}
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
  },
  // Figma: content-row centers its items; the thumbnail stretches to the text column's height.
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  thumb: {
    width: THUMB_WIDTH,
    alignSelf: 'stretch',
    overflow: 'hidden',
  },
  fill: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  thumbBorder: {
    borderWidth: THUMB_BORDER_WIDTH,
    pointerEvents: 'none',
  },
  textColumn: {
    flex: 1,
    minWidth: 0,
    alignItems: 'flex-start',
  },
  texts: {
    alignSelf: 'stretch',
  },
});
