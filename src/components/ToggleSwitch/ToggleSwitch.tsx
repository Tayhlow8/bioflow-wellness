import { useEffect, useState } from 'react';
import { Animated, Easing, Platform, Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { DISABLED_OPACITY, FocusRing, useKeyboardFocus } from '@/components/shared';
import { useTheme } from '@/theme';

// Figma: BioFlow › Toggle Switch (component set 284:2).
// Figma "Value" → value. "State": Pressed and Focus come from interaction, Disabled from `disabled`.
// Hover is not implemented (touch app).

// Geometry from Figma without a token.
const TRACK_WIDTH = 44;
const TRACK_HEIGHT = 24;
const THUMB_SIZE = 20;
const THUMB_INSET = 2;
const THUMB_TRAVEL = TRACK_WIDTH - THUMB_SIZE - THUMB_INSET * 2;
/** Off only: Figma inside stroke, drawn on top so it never moves the thumb. */
const TRACK_BORDER_WIDTH = 1.5;
const ANIMATION_MS = 150;

type ToggleSwitchTrackProps = {
  value: boolean;
  pressed: boolean;
  disabled: boolean;
};

/**
 * The visual part of the switch, without interaction. Used by ToggleSwitch and by List Row,
 * where the whole row is the control.
 */
export function ToggleSwitchTrack({ value, pressed, disabled }: ToggleSwitchTrackProps) {
  const { colors, radius } = useTheme();
  // 0 = Off, 1 = On. Off and On layers cross-fade while the thumb slides.
  const [progress] = useState(() => new Animated.Value(value ? 1 : 0));

  useEffect(() => {
    Animated.timing(progress, {
      toValue: value ? 1 : 0,
      duration: ANIMATION_MS,
      easing: Easing.out(Easing.quad),
      // The web has no native animated module.
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  }, [progress, value]);

  const offOpacity = progress.interpolate({ inputRange: [0, 1], outputRange: [1, 0] });
  const translateX = progress.interpolate({ inputRange: [0, 1], outputRange: [0, THUMB_TRAVEL] });

  const off = disabled
    ? { track: colors.background.surface1, border: colors.border.subtle, thumb: colors.text.disabled }
    : {
        track: pressed ? colors.background.surface3 : colors.background.surface2,
        border: colors.border.default,
        thumb: colors.text.primary,
      };
  const on = disabled
    ? { track: colors.accent.subtle, thumb: colors.text.disabled }
    : { track: pressed ? colors.accent.pressed : colors.accent.default, thumb: colors.text.onAccent };
  const round = { borderRadius: radius.full };

  return (
    <Animated.View style={[styles.track, { opacity: disabled ? DISABLED_OPACITY.secondary : 1 }]}>
      <Animated.View style={[styles.fill, round, { backgroundColor: off.track, opacity: offOpacity }]} />
      <Animated.View style={[styles.fill, round, { backgroundColor: on.track, opacity: progress }]} />
      <Animated.View style={[styles.fill, styles.border, round, { borderColor: off.border, opacity: offOpacity }]} />
      <Animated.View style={[styles.thumb, { transform: [{ translateX }] }]}>
        <Animated.View style={[styles.fill, round, { backgroundColor: off.thumb, opacity: offOpacity }]} />
        <Animated.View style={[styles.fill, round, { backgroundColor: on.thumb, opacity: progress }]} />
      </Animated.View>
    </Animated.View>
  );
}

export type ToggleSwitchProps = {
  /** Figma "Value": On / Off. */
  value: boolean;
  onValueChange: (value: boolean) => void;
  /** Required: the switch has no visible text. Use the label of its row. */
  accessibilityLabel: string;
  disabled?: boolean;
  testID?: string;
  /** Outer positioning only. */
  style?: StyleProp<ViewStyle>;
};

export function ToggleSwitch({
  value,
  onValueChange,
  accessibilityLabel,
  disabled = false,
  testID,
  style,
}: ToggleSwitchProps) {
  const { radius, spacing } = useTheme();
  const { focused, onFocus, onBlur } = useKeyboardFocus();
  // Touch target 44×44: the track is 24 tall.
  const verticalSlop = (spacing[44] - TRACK_HEIGHT) / 2;

  return (
    <Pressable
      onPress={() => onValueChange(!value)}
      onFocus={onFocus}
      onBlur={onBlur}
      onKeyDown={(event) => {
        // Web: react-native-web only maps Space to press on buttons; a switch must toggle with it too.
        if (Platform.OS === 'web' && event.nativeEvent.key === ' ' && !disabled) {
          event.preventDefault();
          onValueChange(!value);
        }
      }}
      disabled={disabled}
      hitSlop={{ top: verticalSlop, bottom: verticalSlop }}
      role="switch"
      aria-checked={value}
      aria-disabled={disabled}
      accessibilityLabel={accessibilityLabel}
      testID={testID}
      style={[styles.root, style]}
    >
      {({ pressed }) => (
        <>
          <FocusRing visible={focused} controlBorderWidth={0} borderRadius={radius.full} />
          <ToggleSwitchTrack value={value} pressed={pressed} disabled={disabled} />
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: {
    width: TRACK_WIDTH,
    height: TRACK_HEIGHT,
    outlineStyle: 'solid',
    outlineWidth: 0,
  },
  track: {
    width: TRACK_WIDTH,
    height: TRACK_HEIGHT,
  },
  fill: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  border: {
    borderWidth: TRACK_BORDER_WIDTH,
    pointerEvents: 'none',
  },
  thumb: {
    position: 'absolute',
    top: THUMB_INSET,
    left: THUMB_INSET,
    width: THUMB_SIZE,
    height: THUMB_SIZE,
  },
});
