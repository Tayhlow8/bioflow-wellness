import type { ReactNode } from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '@/theme';

// Figma: the form groups of "Novo Treino (setup)" (750:1958): label in Label/sm (text/secondary,
// written in capitals in the copy) and its content 12 below. The error line is code-only and
// looks like the Text Input error hint (Body/sm, feedback/danger, no icon).

export type FormSectionRole = 'radiogroup' | 'group';

export type FormSectionProps = {
  /** Section label as written in Figma ("FOCO (GRUPO MUSCULAR)"). Also names the group for screen readers. */
  label: string;
  /** Small text at the right of the label, e.g. the item count ("6"). */
  trailing?: string;
  children: ReactNode;
  /** Single choice → "radiogroup"; several choices → "group". Omit for a plain section. */
  role?: FormSectionRole;
  /** Lay the children out in a wrapping row 8 apart (chips). Default: a column 12 apart. */
  wrap?: boolean;
  /** Shown under the content in danger color, e.g. "Escolha um modelo ou Criar do zero." */
  error?: string;
  testID?: string;
  style?: StyleProp<ViewStyle>;
};

export function FormSection({ label, trailing, children, role, wrap = false, error, testID, style }: FormSectionProps) {
  const { colors, spacing, typography } = useTheme();

  return (
    <View testID={testID} style={[{ gap: spacing[12] }, style]}>
      <View style={[styles.labelRow, { gap: spacing[8] }]}>
        <Text style={[typography.label.sm, styles.labelText, { color: colors.text.secondary }]}>{label}</Text>
        {trailing ? <Text style={[typography.label.sm, { color: colors.text.secondary }]}>{trailing}</Text> : null}
      </View>
      <View
        role={role}
        aria-label={role ? label : undefined}
        style={wrap ? [styles.wrap, { gap: spacing[8] }] : { gap: spacing[12] }}
      >
        {children}
      </View>
      {error ? (
        <Text aria-live="polite" style={[typography.body.sm, { color: colors.feedback.danger }]}>
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  labelText: {
    flexShrink: 1,
  },
  wrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
});
