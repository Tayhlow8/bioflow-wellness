import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { IconButton } from '@/components/IconButton';
import { BORDER_WIDTH } from '@/components/shared';
import { useTheme } from '@/theme';

// Figma: BioFlow › Stepper (component 252:859).
// Figma "Value" (text) → format(value). Both buttons are Icon Button Ghost Small;
// at min / max the button on that side is disabled.

export type StepperProps = {
  /** What is being adjusted, e.g. "Duração". Completes the button labels ("Diminuir Duração"). */
  label: string;
  value: number;
  onValueChange: (value: number) => void;
  /** Amount added or removed per tap. */
  step?: number;
  min?: number;
  max?: number;
  /** How the value is shown, e.g. (v) => `${v} min`. Defaults to the plain number. */
  format?: (value: number) => string;
  disabled?: boolean;
  testID?: string;
  /** Outer positioning only. The stepper fills the width of its parent. */
  style?: StyleProp<ViewStyle>;
};

// Avoids 0.1 + 0.2 style leftovers when the step is fractional.
function addStep(value: number, delta: number) {
  return Math.round((value + delta) * 1e6) / 1e6;
}

export function Stepper({
  label,
  value,
  onValueChange,
  step = 1,
  min = 0,
  max = Number.POSITIVE_INFINITY,
  format = String,
  disabled = false,
  testID,
  style,
}: StepperProps) {
  const { colors, spacing, radius, typography } = useTheme();
  const atMin = value <= min;
  const atMax = value >= max;

  return (
    <View
      testID={testID}
      style={[
        styles.stepper,
        {
          paddingHorizontal: spacing[12] - BORDER_WIDTH,
          paddingVertical: spacing[8] - BORDER_WIDTH,
          borderRadius: radius[12],
          backgroundColor: colors.background.surface2,
          borderColor: colors.border.subtle,
        },
        style,
      ]}
    >
      <IconButton
        icon="minus"
        variant="ghost"
        size="small"
        accessibilityLabel={`Diminuir ${label}`}
        disabled={disabled || atMin}
        onPress={() => onValueChange(Math.max(min, addStep(value, -step)))}
      />
      <Text
        // Screen readers announce the new value after each tap.
        accessibilityLiveRegion="polite"
        numberOfLines={1}
        style={[typography.body.md, styles.value, { color: colors.text.primary }]}
      >
        {format(value)}
      </Text>
      <IconButton
        icon="plus"
        variant="ghost"
        size="small"
        accessibilityLabel={`Aumentar ${label}`}
        disabled={disabled || atMax}
        onPress={() => onValueChange(Math.min(max, addStep(value, step)))}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  stepper: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: BORDER_WIDTH,
  },
  value: {
    flex: 1,
    textAlign: 'center',
  },
});
