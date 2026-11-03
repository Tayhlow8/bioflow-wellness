import { StyleSheet, View } from 'react-native';
import { useTheme } from '@/theme';
import { BORDER_WIDTH } from './surface';

// Focus = two-layer structure from Figma: 2px accent ring, 3px gap, then the surface.
// Drawn as an overlay so focusing never shifts the layout.
export const FOCUS_RING_GAP = 3;
const FOCUS_RING_WIDTH = 2;

type FocusRingProps = {
  visible: boolean;
  /** Border width of the control the ring wraps (Button/IconButton: 1, TextInput: 1.5). */
  controlBorderWidth?: number;
  /** Outer radius of the ring. Defaults to fully rounded. */
  borderRadius?: number;
};

export function FocusRing({ visible, controlBorderWidth = BORDER_WIDTH, borderRadius }: FocusRingProps) {
  const { colors, radius } = useTheme();
  if (!visible) return null;
  const offset = -(controlBorderWidth + FOCUS_RING_GAP + FOCUS_RING_WIDTH);
  return (
    <View
      style={[
        styles.ring,
        {
          top: offset,
          right: offset,
          bottom: offset,
          left: offset,
          borderRadius: borderRadius ?? radius.full,
          borderColor: colors.accent.default,
        },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  ring: {
    position: 'absolute',
    borderWidth: FOCUS_RING_WIDTH,
    pointerEvents: 'none',
  },
});
