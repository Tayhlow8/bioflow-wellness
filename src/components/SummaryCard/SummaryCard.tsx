import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { BORDER_WIDTH } from '@/components/shared';
import { useTheme } from '@/theme';

// Figma: the card at the top of "Montar Treino (modelo)" (758:2063, a frame, not a component).
// surface-2, border/subtle, radius 12, padding 12, gap 4; title Heading/sm, detail Body/sm.
// Static: shows what the screen is about (e.g. the workout being built).

export type SummaryCardProps = {
  title: string;
  /** Second line, e.g. "Modelo Full Body A · 6 exercícios". */
  detail?: string;
  testID?: string;
  style?: StyleProp<ViewStyle>;
};

export function SummaryCard({ title, detail, testID, style }: SummaryCardProps) {
  const { colors, spacing, radius, typography } = useTheme();

  return (
    <View
      testID={testID}
      style={[
        styles.root,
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
      <Text role="heading" style={[typography.heading.sm, { color: colors.text.primary }]}>
        {title}
      </Text>
      {detail ? <Text style={[typography.body.sm, { color: colors.text.secondary }]}>{detail}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    alignSelf: 'stretch',
    borderWidth: BORDER_WIDTH,
  },
});
