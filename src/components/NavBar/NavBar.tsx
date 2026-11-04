import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { Icon, type IconName } from '@/components/Icon';
import { BORDER_WIDTH, FocusRing, useKeyboardFocus } from '@/components/shared';
import { useTheme } from '@/theme';

// Figma: BioFlow › Nav Bar › "Nav Bar" (trainer, 428:2088) and "Nav Bar Cliente" (428:2027).
// Figma "Aba Ativa" → activeTab. Only on root screens (rule in .cursor/rules/00-project.mdc).
// Both apps share this component; the tab lists below mirror the two Figma components.

export type NavTab = {
  key: string;
  label: string;
  icon: IconName;
};

export const TRAINER_TABS = [
  { key: 'inicio', label: 'Início', icon: 'home' },
  { key: 'biblioteca', label: 'Biblioteca', icon: 'library' },
  { key: 'alunos', label: 'Alunos', icon: 'users' },
  { key: 'gestao', label: 'Gestão', icon: 'settings' },
] as const satisfies readonly NavTab[];

export const CLIENT_TABS = [
  { key: 'home', label: 'Home', icon: 'home' },
  { key: 'treinos', label: 'Treinos', icon: 'dumbbell' },
  { key: 'progresso', label: 'Progresso', icon: 'bar-chart' },
  { key: 'perfil', label: 'Perfil', icon: 'user' },
] as const satisfies readonly NavTab[];

export type NavBarProps = {
  tabs: readonly NavTab[];
  /** Figma "Aba Ativa": key of the current tab. */
  activeTab: string;
  onTabPress: (key: string) => void;
  /** Outer positioning only. The bar fills the width of its parent. */
  style?: StyleProp<ViewStyle>;
};

// Geometry from Figma without a token.
const ICON_SIZE = 24;
const INDICATOR_WIDTH = 16;
const INDICATOR_HEIGHT = 3;

function TabItem({ tab, active, onPress }: { tab: NavTab; active: boolean; onPress: () => void }) {
  const { colors, spacing, radius, typography } = useTheme();
  const { focused, onFocus, onBlur } = useKeyboardFocus();
  const color = active ? colors.text.primary : colors.text.secondary;

  return (
    <Pressable
      onPress={onPress}
      onFocus={onFocus}
      onBlur={onBlur}
      hitSlop={{ top: spacing[12], bottom: spacing[12], left: spacing[8], right: spacing[8] }}
      role="tab"
      aria-selected={active}
      accessibilityLabel={tab.label}
      style={[styles.tab, { gap: spacing[4] }]}
    >
      <FocusRing visible={focused} controlBorderWidth={0} borderRadius={radius[8]} />
      <Icon name={tab.icon} size={ICON_SIZE} color={color} />
      <Text style={[typography.label.sm, { color }]}>{tab.label}</Text>
      {active ? (
        <View
          style={[styles.indicator, { borderRadius: radius.full, backgroundColor: colors.accent.default }]}
        />
      ) : null}
    </Pressable>
  );
}

export function NavBar({ tabs, activeTab, onTabPress, style }: NavBarProps) {
  const { colors, spacing, radius } = useTheme();
  return (
    <View
      role="tablist"
      style={[
        styles.bar,
        {
          paddingHorizontal: spacing[16] - BORDER_WIDTH,
          paddingVertical: spacing[12] - BORDER_WIDTH,
          borderRadius: radius[24],
          backgroundColor: colors.background.surface2,
          borderColor: colors.border.subtle,
        },
        style,
      ]}
    >
      {tabs.map((tab) => (
        <TabItem
          key={tab.key}
          tab={tab}
          active={tab.key === activeTab}
          onPress={() => onTabPress(tab.key)}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    justifyContent: 'space-between',
    // Top-aligned: the active tab is taller (indicator), so centering would make icons jump.
    alignItems: 'flex-start',
    borderWidth: BORDER_WIDTH,
  },
  tab: {
    alignItems: 'center',
    outlineStyle: 'solid',
    outlineWidth: 0,
  },
  indicator: {
    width: INDICATOR_WIDTH,
    height: INDICATOR_HEIGHT,
  },
});
