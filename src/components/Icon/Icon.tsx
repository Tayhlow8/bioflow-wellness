import { StyleSheet } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { useTheme } from '@/theme';
import { icons, type IconName } from './icons.generated';

// Icons come from the Figma icon components (drawn on a 24px grid) via
// design/icons → scripts/generate-icons.mjs. Never use an icon library directly.

export type IconProps = {
  name: IconName;
  /** Rendered size in px. Figma slots: 24 (default), 20, 18, 14. */
  size?: number;
  /** Defaults to text.primary. Pass a theme color, never a raw hex. */
  color?: string;
};

export const ICON_NAMES = Object.keys(icons) as IconName[];

/**
 * Decorative icon: the control around it carries the accessible label.
 * (No a11y props here: react-native-svg forwards them to the DOM on web and React warns.)
 */
export function Icon({ name, size = 24, color }: IconProps) {
  const { colors } = useTheme();
  return (
    <SvgXml
      xml={icons[name]}
      width={size}
      height={size}
      color={color ?? colors.text.primary}
      style={styles.icon}
    />
  );
}

const styles = StyleSheet.create({
  // Icons keep their size inside rows: on web the <svg> would otherwise shrink to 0 in a tight flex row.
  icon: {
    flexShrink: 0,
  },
});
