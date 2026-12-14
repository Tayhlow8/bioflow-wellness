import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BORDER_WIDTH } from '@/components/shared';
import { useTheme } from '@/theme';

// Figma: BioFlow › Bottom Bar (component set 852:2274, page Screens). "Botões" = how many buttons you pass.
// surface-1, top line border/subtle, padding 12 on top and 16 on the sides, 12 between buttons.
// Figma's "Home Indicator" (22 + 12 gap = 34) is the iPhone home-indicator area: here it is the
// safe-area inset, never less than 12.

export type BottomBarProps = {
  /** The screen actions, usually Button fullWidth (primary first, then a ghost one). */
  children: ReactNode;
  testID?: string;
};

export function BottomBar({ children, testID }: BottomBarProps) {
  const { colors, spacing } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View
      testID={testID}
      style={[
        styles.root,
        {
          gap: spacing[12],
          paddingTop: spacing[12] - BORDER_WIDTH,
          paddingHorizontal: spacing[16],
          paddingBottom: Math.max(insets.bottom, spacing[12]),
          backgroundColor: colors.background.surface1,
          borderTopColor: colors.border.subtle,
        },
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    alignSelf: 'stretch',
    borderTopWidth: BORDER_WIDTH,
  },
});
