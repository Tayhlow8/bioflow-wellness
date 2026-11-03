import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Badge, type BadgeColor, type BadgeVariant } from '@/components/Badge';
import { Button, type ButtonSize, type ButtonVariant } from '@/components/Button';
import { Icon, ICON_NAMES } from '@/components/Icon';
import { IconButton, type IconButtonSize } from '@/components/IconButton';
import { useTheme } from '@/theme';

const VARIANTS: { value: ButtonVariant; title: string }[] = [
  { value: 'primary', title: 'Primary' },
  { value: 'secondary', title: 'Secondary' },
  { value: 'ghost', title: 'Ghost' },
];

const SIZES: { value: ButtonSize & IconButtonSize; title: string }[] = [
  { value: 'large', title: 'Large' },
  { value: 'medium', title: 'Medium' },
  { value: 'small', title: 'Small' },
];

const BUTTON_STATES: { key: string; title: string; disabled?: boolean; loading?: boolean }[] = [
  { key: 'default', title: 'Default' },
  { key: 'disabled', title: 'Disabled', disabled: true },
  { key: 'loading', title: 'Loading', loading: true },
];

const BADGE_VARIANTS: { value: BadgeVariant; title: string }[] = [
  { value: 'strong', title: 'Strong' },
  { value: 'fill', title: 'Fill' },
  { value: 'border', title: 'Border' },
];

const BADGE_COLORS: BadgeColor[] = ['neutral', 'accent', 'danger', 'success', 'warning'];

const ICON_BUTTON_STATES: { key: string; title: string; disabled?: boolean }[] = [
  { key: 'default', title: 'Default' },
  { key: 'disabled', title: 'Disabled', disabled: true },
];

export default function GalleryScreen() {
  const { colors, spacing, typography } = useTheme();
  const [lastPressed, setLastPressed] = useState<string | null>(null);

  const caption = [typography.label.md, { color: colors.text.secondary }];
  const sectionTitle = [typography.heading.md, { color: colors.text.primary }];
  const groupTitle = [typography.heading.sm, { color: colors.text.primary }];

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.background.canvas }]}>
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: spacing[16],
          paddingVertical: spacing[24],
          gap: spacing[40],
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

        {/* Button */}
        <View style={{ gap: spacing[24] }}>
          <Text style={sectionTitle}>Button</Text>
          {VARIANTS.map((variant) => (
            <View key={variant.value} style={{ gap: spacing[16] }}>
              <Text style={groupTitle}>{variant.title}</Text>
              {BUTTON_STATES.map((state) => (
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
                        onPress={() => setLastPressed(`Button ${variant.title} · ${size.title}`)}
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
              onPress={() => setLastPressed('Button Primary · Full width')}
            />
          </View>
        </View>

        {/* Icon Button */}
        <View style={{ gap: spacing[24] }}>
          <Text style={sectionTitle}>Icon Button</Text>
          {VARIANTS.map((variant) => (
            <View key={variant.value} style={{ gap: spacing[16] }}>
              <Text style={groupTitle}>{variant.title}</Text>
              {ICON_BUTTON_STATES.map((state) => (
                <View key={state.key} style={{ gap: spacing[8] }}>
                  <Text style={caption}>{state.title.toUpperCase()}</Text>
                  <View style={[styles.row, { gap: spacing[16] }]}>
                    {SIZES.map((size) => (
                      <IconButton
                        key={size.value}
                        icon="plus"
                        accessibilityLabel="Adicionar"
                        variant={variant.value}
                        size={size.value}
                        disabled={state.disabled}
                        onPress={() => setLastPressed(`Icon Button ${variant.title} · ${size.title}`)}
                      />
                    ))}
                  </View>
                </View>
              ))}
            </View>
          ))}
        </View>

        {/* Badge */}
        <View style={{ gap: spacing[24] }}>
          <Text style={sectionTitle}>Badge</Text>
          {BADGE_VARIANTS.map((variant) => (
            <View key={variant.value} style={{ gap: spacing[12] }}>
              <Text style={groupTitle}>{variant.title}</Text>
              {(['medium', 'small'] as const).map((size) => (
                <View key={size} style={{ gap: spacing[8] }}>
                  <Text style={caption}>{size.toUpperCase()}</Text>
                  <View style={[styles.row, { gap: spacing[8] }]}>
                    {BADGE_COLORS.map((color) => (
                      <Badge key={color} label="Badge" color={color} variant={variant.value} size={size} />
                    ))}
                  </View>
                </View>
              ))}
            </View>
          ))}
          <View style={{ gap: spacing[8] }}>
            <Text style={caption}>EXEMPLOS</Text>
            <View style={[styles.row, { gap: spacing[8] }]}>
              <Badge label="Em andamento" color="accent" variant="fill" size="small" />
              <Badge label="Em andamento" variant="border" size="small" />
              <Badge label="Concluído" color="success" variant="fill" leadingIcon="check" />
            </View>
          </View>
        </View>

        {/* Icons */}
        <View style={{ gap: spacing[16] }}>
          <Text style={sectionTitle}>Ícones</Text>
          <View style={[styles.row, { gap: spacing[16] }]}>
            {ICON_NAMES.map((name) => (
              <View key={name} style={[styles.iconCell, { gap: spacing[8] }]}>
                <Icon name={name} />
                <Text style={[typography.body.sm, { color: colors.text.secondary }]}>{name}</Text>
              </View>
            ))}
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
  iconCell: {
    alignItems: 'center',
  },
});
