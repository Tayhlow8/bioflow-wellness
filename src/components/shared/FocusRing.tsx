import { StyleSheet, View } from 'react-native';
import { useTheme } from '@/theme';
import { BORDER_WIDTH } from './surface';

// Focus = two-layer structure from Figma: 2px accent ring, 3px gap, then the surface.
// Drawn as an overlay so focusing never shifts the layout.
const FOCUS_RING_GAP = 3;
const FOCUS_RING_WIDTH = 2;
const FOCUS_RING_OFFSET = -(BORDER_WIDTH + FOCUS_RING_GAP + FOCUS_RING_WIDTH);

export function FocusRing({ visible }: { visible: boolean }) {
  const { colors, radius } = useTheme();
  if (!visible) return null;
  return (
    <View style={[styles.ring, { borderRadius: radius.full, borderColor: colors.accent.default }]} />
  );
}

const styles = StyleSheet.create({
  ring: {
    position: 'absolute',
    top: FOCUS_RING_OFFSET,
    right: FOCUS_RING_OFFSET,
    bottom: FOCUS_RING_OFFSET,
    left: FOCUS_RING_OFFSET,
    borderWidth: FOCUS_RING_WIDTH,
    pointerEvents: 'none',
  },
});
