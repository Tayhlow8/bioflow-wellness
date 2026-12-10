import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { Icon, type IconName } from '@/components/Icon';
import { FOCUS_RING_GAP, FocusRing, useKeyboardFocus } from '@/components/shared';
import { useTheme } from '@/theme';

// Figma: BioFlow › SheetOption (component 712:1601, page Screens). Used in the "Criar novo" bottom sheet.
// Figma "Título" / "Subtítulo" / "Ícone" (swap) → title / subtitle / icon.

export type SheetOptionProps = {
  title: string;
  subtitle: string;
  /** Icon in the accent square. Figma suggests dumbbell, utensils and calendar. */
  icon?: IconName;
  onPress: () => void;
  testID?: string;
  /** Outer positioning only. The option fills the width of its parent. */
  style?: StyleProp<ViewStyle>;
};

// Geometry from Figma without a token.
const ICON_BOX = 44;
const ICON_SIZE = 24;
const CHEVRON_SIZE = 20;
const FOCUS_RING_WIDTH = 2;

export function SheetOption({ title, subtitle, icon = 'dumbbell', onPress, testID, style }: SheetOptionProps) {
  const { colors, spacing, radius, typography } = useTheme();
  const { focused, onFocus, onBlur } = useKeyboardFocus();

  return (
    <Pressable
      testID={testID}
      role="button"
      accessibilityLabel={`${title}. ${subtitle}`}
      onPress={onPress}
      onFocus={onFocus}
      onBlur={onBlur}
      style={({ pressed }) => [
        styles.root,
        {
          gap: spacing[12],
          padding: spacing[16],
          borderRadius: radius[16],
          // Code-only: Figma has no pressed state; surface-3 like List Row.
          backgroundColor: pressed ? colors.background.surface3 : colors.background.surface2,
        },
        style,
      ]}
    >
      <View style={[styles.iconBox, { borderRadius: radius[12], backgroundColor: colors.accent.subtle }]}>
        <Icon name={icon} size={ICON_SIZE} color={colors.accent.default} />
      </View>
      <View style={[styles.texts, { gap: spacing[4] }]}>
        <Text style={[typography.title.md, { color: colors.text.primary }]}>{title}</Text>
        <Text style={[typography.body.sm, { color: colors.text.secondary }]}>{subtitle}</Text>
      </View>
      <Icon name="chevron-right" size={CHEVRON_SIZE} color={colors.text.secondary} />
      <FocusRing
        visible={focused}
        controlBorderWidth={0}
        borderRadius={radius[16] + FOCUS_RING_GAP + FOCUS_RING_WIDTH}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBox: {
    width: ICON_BOX,
    height: ICON_BOX,
    alignItems: 'center',
    justifyContent: 'center',
  },
  texts: {
    flex: 1,
    minWidth: 0,
  },
});
