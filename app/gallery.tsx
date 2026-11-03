import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, type ButtonSize, type ButtonVariant } from '@/components/Button';
import { useTheme } from '@/theme';

const VARIANTS: { value: ButtonVariant; title: string }[] = [
  { value: 'primary', title: 'Primary' },
  { value: 'secondary', title: 'Secondary' },
  { value: 'ghost', title: 'Ghost' },
];

const SIZES: { value: ButtonSize; title: string }[] = [
  { value: 'large', title: 'Large' },
  { value: 'medium', title: 'Medium' },
  { value: 'small', title: 'Small' },
];

const STATES: { key: string; title: string; disabled?: boolean; loading?: boolean }[] = [
  { key: 'default', title: 'Default' },
  { key: 'disabled', title: 'Disabled', disabled: true },
  { key: 'loading', title: 'Loading', loading: true },
];

export default function GalleryScreen() {
  const { colors, spacing, typography } = useTheme();
  const [lastPressed, setLastPressed] = useState<string | null>(null);

  const caption = [typography.label.md, { color: colors.text.secondary }];

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.background.canvas }]}>
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: spacing[16],
          paddingVertical: spacing[24],
          gap: spacing[32],
        }}
      >
        <View style={{ gap: spacing[8] }}>
          <Text style={[typography.heading.lg, { color: colors.text.primary }]}>Gallery</Text>
          <Text style={[typography.body.md, { color: colors.text.secondary }]}>
            Toque num botão para ver o estado Pressed. No navegador, use Tab para ver o Focus.
          </Text>
          <Text style={[typography.body.sm, { color: colors.text.secondary }]}>
            {lastPressed ? `Último toque: ${lastPressed}` : 'Nenhum toque ainda.'}
          </Text>
        </View>

        <View style={{ gap: spacing[24] }}>
          <Text style={[typography.heading.md, { color: colors.text.primary }]}>Button</Text>

          {VARIANTS.map((variant) => (
            <View key={variant.value} style={{ gap: spacing[16] }}>
              <Text style={[typography.heading.sm, { color: colors.text.primary }]}>
                {variant.title}
              </Text>
              {STATES.map((state) => (
                <View key={state.key} style={{ gap: spacing[8] }}>
                  <Text style={caption}>{state.title.toUpperCase()}</Text>
                  <View style={[styles.row, { gap: spacing[12] }]}>
                    {SIZES.map((size) => (
                      <Button
                        key={size.value}
                        label="Iniciar treino"
                        variant={variant.value}
                        size={size.value}
                        disabled={state.disabled}
                        loading={state.loading}
                        onPress={() => setLastPressed(`${variant.title} · ${size.title}`)}
                      />
                    ))}
                  </View>
                </View>
              ))}
            </View>
          ))}

          <View style={{ gap: spacing[8] }}>
            <Text style={caption}>FULL WIDTH</Text>
            <Button
              label="Iniciar treino"
              fullWidth
              onPress={() => setLastPressed('Primary · Full width')}
            />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
});
