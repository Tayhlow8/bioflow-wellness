import { View } from 'react-native';
import { Tabs } from 'expo-router';
import { NavBar, TRAINER_TABS } from '@/components/NavBar';
import { useTheme } from '@/theme';

// Trainer root tabs (rule: Nav Bar only on root screens). Route names match TRAINER_TABS keys.
export default function TrainerTabsLayout() {
  const { colors } = useTheme();

  return (
    <Tabs
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.background.canvas } }}
      tabBar={({ state, navigateToTab, insets }) => (
        <View style={{ backgroundColor: colors.background.canvas, paddingBottom: insets.bottom }}>
          <NavBar
            tabs={TRAINER_TABS}
            activeTab={state.routes[state.index]?.name ?? 'inicio'}
            onTabPress={(name) => {
              const route = state.routes.find((r) => r.name === name);
              if (route) navigateToTab(route.key);
            }}
          />
        </View>
      )}
    >
      {TRAINER_TABS.map((tab) => (
        <Tabs.Screen key={tab.key} name={tab.key} options={{ title: tab.label }} />
      ))}
    </Tabs>
  );
}
