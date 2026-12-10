import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { BORDER_WIDTH } from '@/components/shared';
import { useTheme } from '@/theme';

// Figma: BioFlow › StatCard (component, page Screens). Number tile of the trainer home (S4).
// Figma "Valor" / "Rótulo" → value / label. In a row, give each card flex: 1 and a gap of 8.

export type StatCardProps = {
  value: number | string;
  /** e.g. "Treinos", "Alunos", "Publicados". */
  label: string;
  testID?: string;
  /** Outer positioning only (flex, margins). */
  style?: StyleProp<ViewStyle>;
};

export function StatCard({ value, label, testID, style }: StatCardProps) {
  const { colors, spacing, radius, typography } = useTheme();
  return (
    <View
      testID={testID}
      accessible
      accessibilityLabel={`${value} ${label}`}
      style={[
        styles.card,
        {
          gap: spacing[4],
          padding: spacing[12] - BORDER_WIDTH,
          borderRadius: radius[12],
          backgroundColor: colors.background.surface2,
          borderColor: colors.border.subtle,
        },
        style,
      ]}
    >
      <Text numberOfLines={1} style={[typography.numeric.lg, { color: colors.accent.default }]}>
        {value}
      </Text>
      <Text numberOfLines={1} style={[typography.body.sm, { color: colors.text.secondary }]}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: BORDER_WIDTH,
  },
});
