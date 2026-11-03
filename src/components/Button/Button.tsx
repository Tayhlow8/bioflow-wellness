import { useEffect, useState } from 'react';
import {
  Animated,
  Easing,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  type GestureResponderEvent,
  type NativeSyntheticEvent,
  type StyleProp,
  type TargetedEvent,
  type ViewStyle,
} from 'react-native';
import { Image, type ImageProps } from 'expo-image';
import { useTheme, type Tokens } from '@/theme';

// Figma: BioFlow › Buttons › "Button" (component set 66:48).
// Figma "Style" → variant, "Size" → size, "State" → disabled / loading props.
// Pressed and Focus come from the Pressable at runtime, never from props.
// Hover is intentionally not implemented: mobile has no hover (see .cursor/rules/10-design-tokens.mdc).

export type ButtonVariant = 'primary' | 'secondary' | 'ghost';
export type ButtonSize = 'large' | 'medium' | 'small';

export type ButtonProps = {
  /** Button text. Any casing works: it is rendered uppercase, as in Figma. */
  label: string;
  onPress?: (event: GestureResponderEvent) => void;
  /** Figma "Style". */
  variant?: ButtonVariant;
  /** Figma "Size". */
  size?: ButtonSize;
  /** Figma State=Disabled. */
  disabled?: boolean;
  /** Figma State=Loading: shows the spinner, keeps the width and blocks presses. */
  loading?: boolean;
  /** Full-width CTA: stretches up to the 4-column mobile grid (344). Default is hug. */
  fullWidth?: boolean;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  testID?: string;
  /** Outer positioning only (margins, alignSelf). Appearance comes from variant/size. */
  style?: StyleProp<ViewStyle>;
};

// Geometry from the Figma component that has no token (yet).
const BORDER_WIDTH = 1; // 1px inside stroke; Primary gets a transparent one so every style has the same box
const FOCUS_RING_GAP = 3;
const FOCUS_RING_WIDTH = 2;
const FOCUS_RING_OFFSET = -(BORDER_WIDTH + FOCUS_RING_GAP + FOCUS_RING_WIDTH);
const DISABLED_OPACITY: Record<ButtonVariant, number> = { primary: 0.3, secondary: 0.4, ghost: 0.4 };
const SPINNER_DURATION_MS = 800;

type SpinnerSource = ImageProps['source'];

// Spinner SVGs exported from the Figma Loading variants (sizes are the SVG root sizes).
const SPINNER: Record<ButtonVariant, Record<ButtonSize, SpinnerSource>> = {
  primary: {
    large: require('./assets/spinner-primary-lg.svg'),
    medium: require('./assets/spinner-primary-md.svg'),
    small: require('./assets/spinner-primary-sm.svg'),
  },
  secondary: {
    large: require('./assets/spinner-secondary-lg.svg'),
    medium: require('./assets/spinner-secondary-md.svg'),
    small: require('./assets/spinner-secondary-sm.svg'),
  },
  ghost: {
    large: require('./assets/spinner-ghost-lg.svg'),
    medium: require('./assets/spinner-ghost-md.svg'),
    small: require('./assets/spinner-ghost-sm.svg'),
  },
};
const SPINNER_SIZE: Record<ButtonSize, number> = { large: 20, medium: 18, small: 14 };

function getSizeStyle(tokens: Tokens, size: ButtonSize) {
  const { spacing, typography } = tokens;
  switch (size) {
    case 'large':
      return { paddingH: spacing[28], paddingV: spacing[16], text: typography.button.lg, hitSlop: 0 };
    case 'medium':
      return { paddingH: spacing[24], paddingV: spacing[12], text: typography.button.md, hitSlop: spacing[4] };
    case 'small':
      return { paddingH: spacing[20], paddingV: spacing[8], text: typography.button.sm, hitSlop: spacing[8] };
  }
}

type VisualState = { pressed: boolean; focused: boolean; disabled: boolean };

function getColors(colors: Tokens['colors'], variant: ButtonVariant, state: VisualState) {
  switch (variant) {
    case 'primary':
      return {
        background: state.pressed ? colors.accent.pressed : colors.accent.default,
        border: 'transparent',
        label: state.disabled ? colors.text.disabled : colors.text.onAccent,
      };
    case 'secondary':
      return {
        background: state.pressed ? colors.background.surface3 : colors.background.surface2,
        // In the Focus variant the ring replaces the surface border.
        border: state.focused ? 'transparent' : colors.border.default,
        label: state.disabled ? colors.text.secondary : colors.text.primary,
      };
    case 'ghost':
      return {
        background: state.pressed ? colors.accent.subtle : 'transparent',
        border: colors.border.default,
        label: state.disabled ? colors.text.secondary : colors.accent.default,
      };
  }
}

// On web, only show the ring for keyboard focus (:focus-visible), not after a click.
function isKeyboardFocus(event: NativeSyntheticEvent<TargetedEvent>): boolean {
  if (Platform.OS !== 'web') return true;
  const target = event.nativeEvent.target as unknown as { matches?: (selector: string) => boolean };
  return target.matches?.(':focus-visible') ?? true;
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'large',
  disabled = false,
  loading = false,
  fullWidth = false,
  accessibilityLabel,
  accessibilityHint,
  testID,
  style,
}: ButtonProps) {
  const tokens = useTheme();
  const { colors, radius, grid } = tokens;
  const [focused, setFocused] = useState(false);

  const sizeStyle = getSizeStyle(tokens, size);
  const inactive = disabled || loading;
  const labelColor = getColors(colors, variant, { pressed: false, focused, disabled }).label;
  const fullWidthMax =
    grid.mobile.columns * grid.mobile.columnWidth + (grid.mobile.columns - 1) * grid.mobile.gutter;

  return (
    <Pressable
      onPress={onPress}
      disabled={inactive}
      onFocus={(event) => setFocused(isKeyboardFocus(event))}
      onBlur={() => setFocused(false)}
      hitSlop={sizeStyle.hitSlop}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: inactive, busy: loading }}
      testID={testID}
      style={({ pressed }) => {
        const c = getColors(colors, variant, { pressed: pressed && !inactive, focused, disabled });
        return [
          styles.base,
          {
            borderRadius: radius.full,
            paddingHorizontal: sizeStyle.paddingH - BORDER_WIDTH,
            paddingVertical: sizeStyle.paddingV - BORDER_WIDTH,
            backgroundColor: c.background,
            borderColor: c.border,
            opacity: disabled ? DISABLED_OPACITY[variant] : 1,
          },
          fullWidth ? { alignSelf: 'stretch', maxWidth: fullWidthMax } : styles.hug,
          style,
        ];
      }}
    >
      {focused && !inactive ? (
        <View
          style={[
            styles.focusRing,
            { borderRadius: radius.full, borderColor: colors.accent.default },
          ]}
        />
      ) : null}
      <Text
        numberOfLines={1}
        style={[sizeStyle.text, styles.label, { color: labelColor }, loading && styles.hidden]}
      >
        {label}
      </Text>
      {loading ? (
        <View style={styles.spinnerSlot}>
          <Spinner source={SPINNER[variant][size]} size={SPINNER_SIZE[size]} />
        </View>
      ) : null}
    </Pressable>
  );
}

function Spinner({ source, size }: { source: SpinnerSource; size: number }) {
  const [rotation] = useState(() => new Animated.Value(0));

  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(rotation, {
        toValue: 1,
        duration: SPINNER_DURATION_MS,
        easing: Easing.linear,
        useNativeDriver: Platform.OS !== 'web',
      }),
    );
    loop.start();
    return () => loop.stop();
  }, [rotation]);

  const rotate = rotation.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });

  return (
    <Animated.View style={{ width: size, height: size, transform: [{ rotate }] }}>
      <Image source={source} style={{ width: size, height: size }} contentFit="contain" />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: BORDER_WIDTH,
    // The focus ring below replaces the browser's default outline on web
    // (a 0-width solid outline overrides Chrome's 'auto' focus ring).
    outlineStyle: 'solid',
    outlineWidth: 0,
  },
  hug: {
    alignSelf: 'flex-start',
  },
  label: {
    textTransform: 'uppercase',
  },
  hidden: {
    opacity: 0,
  },
  spinnerSlot: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
    pointerEvents: 'none',
  },
  focusRing: {
    position: 'absolute',
    top: FOCUS_RING_OFFSET,
    right: FOCUS_RING_OFFSET,
    bottom: FOCUS_RING_OFFSET,
    left: FOCUS_RING_OFFSET,
    borderWidth: FOCUS_RING_WIDTH,
    pointerEvents: 'none',
  },
});
