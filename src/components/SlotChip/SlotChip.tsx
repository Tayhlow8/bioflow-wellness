import { Pressable, StyleSheet, Text, type StyleProp, type ViewStyle } from 'react-native';
import { BORDER_WIDTH, FOCUS_RING_GAP, FocusRing, useKeyboardFocus } from '@/components/shared';
import { useTheme } from '@/theme';

// Figma: BioFlow › SlotChip (component set 739:1913, page Screens).
// Figma "Estado" → selected (Default / Selecionado). "Label" → label.
// Used for time slots, duration, level, muscle focus, restrictions and list filters.
// Both states share a 1px border (lime when selected) so the chip never jumps: 40px tall.

export type SlotChipProps = {
  label: string;
  selected: boolean;
  onPress: () => void;
  /** 'single' = one choice in the group (radio). 'multiple' = several can be on (checkbox). */
  selectionMode?: 'single' | 'multiple';
  testID?: string;
  /** Outer positioning only. */
  style?: StyleProp<ViewStyle>;
};

// 40px chip → 44px touch target.
const HIT_SLOP = { top: 2, bottom: 2, left: 0, right: 0 };
const FOCUS_RING_WIDTH = 2;

export function SlotChip({ label, selected, onPress, selectionMode = 'single', testID, style }: SlotChipProps) {
  const { colors, spacing, radius, typography } = useTheme();
  const { focused, onFocus, onBlur } = useKeyboardFocus();

  return (
    <Pressable
      testID={testID}
      role={selectionMode === 'single' ? 'radio' : 'checkbox'}
      aria-checked={selected}
      accessibilityLabel={label}
      onPress={onPress}
      onFocus={onFocus}
      onBlur={onBlur}
      hitSlop={HIT_SLOP}
      style={({ pressed }) => [
        styles.chip,
        {
          paddingVertical: spacing[12],
          paddingHorizontal: spacing[16],
          borderRadius: radius[12],
          // Code-only pressed colors: Figma has no pressed state for the chip.
          backgroundColor: selected
            ? pressed
              ? colors.accent.pressed
              : colors.accent.default
            : pressed
              ? colors.background.surface3
              : colors.background.surface2,
          borderColor: selected ? (pressed ? colors.accent.pressed : colors.accent.default) : colors.border.subtle,
        },
        style,
      ]}
    >
      <Text
        numberOfLines={1}
        style={[typography.label.md, { color: selected ? colors.text.onAccent : colors.text.primary }]}
      >
        {label}
      </Text>
      <FocusRing
        visible={focused}
        controlBorderWidth={BORDER_WIDTH}
        borderRadius={radius[12] + BORDER_WIDTH + FOCUS_RING_GAP + FOCUS_RING_WIDTH}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    alignSelf: 'flex-start',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: BORDER_WIDTH,
  },
});
