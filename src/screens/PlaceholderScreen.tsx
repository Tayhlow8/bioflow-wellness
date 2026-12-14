import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Header } from '@/components/Header';
import { HintBanner } from '@/components/HintBanner';
import { RootHeader } from '@/components/RootHeader';
import { useTheme } from '@/theme';

// Temporary screen for destinations that are not built in code yet.
// Root tabs show the RootHeader; stack screens show the Header with a back button.

type PlaceholderScreenProps = {
  title: string;
  /** true for tab roots (RootHeader, no back). */
  root?: boolean;
};

export function PlaceholderScreen({ title, root = false }: PlaceholderScreenProps) {
  const { colors, spacing } = useTheme();
  return (
    <SafeAreaView edges={['top']} style={[styles.screen, { backgroundColor: colors.background.canvas }]}>
      {root ? <RootHeader title={title} /> : <Header title={title} onBack={() => router.back()} />}
      <View style={[styles.divider, { backgroundColor: colors.border.subtle }]} />
      <View style={{ padding: spacing[16] }}>
        <HintBanner message={`A tela "${title}" ainda não foi montada no código.`} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  divider: { height: 1 },
});
