import { StyleSheet } from 'react-native';
import type { Tokens } from '@/theme';

// Shared surface rules for pressable DS controls (Button, IconButton).
// Values come from the Figma components; the ones without a token are named here.

export type SurfaceVariant = 'primary' | 'secondary' | 'ghost';

/** 1px inside stroke on every style (transparent on Primary) so all styles share one box. */
export const BORDER_WIDTH = 1;

export const DISABLED_OPACITY: Record<SurfaceVariant, number> = {
  primary: 0.3,
  secondary: 0.4,
  ghost: 0.4,
};

export function getSurfaceColors(
  colors: Tokens['colors'],
  variant: SurfaceVariant,
  state: { pressed: boolean; focused: boolean },
) {
  switch (variant) {
    case 'primary':
      return {
        background: state.pressed ? colors.accent.pressed : colors.accent.default,
        border: 'transparent',
      };
    case 'secondary':
      return {
        background: state.pressed ? colors.background.surface3 : colors.background.surface2,
        // In the Focus variant the ring replaces the surface border.
        border: state.focused ? 'transparent' : colors.border.default,
      };
    case 'ghost':
      return {
        background: state.pressed ? colors.accent.subtle : 'transparent',
        border: colors.border.default,
      };
  }
}

export const surfaceStyles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: BORDER_WIDTH,
    // FocusRing replaces the browser's default outline on web
    // (a 0-width solid outline overrides Chrome's 'auto' focus ring).
    outlineStyle: 'solid',
    outlineWidth: 0,
  },
});
