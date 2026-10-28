// Mapeia os nomes de fonte dos tokens (gerados) para os pacotes @expo-google-fonts.
// Instale: npx expo install expo-font expo-splash-screen @expo-google-fonts/barlow-condensed @expo-google-fonts/dm-sans
// ⚠️ Confirme os nomes exportados na versão instalada; se mudarem, ajuste aqui e no FONT_FAMILY de scripts/generate-tokens.mjs.
import { useFonts } from 'expo-font';
import {
  BarlowCondensed_700Bold,
  BarlowCondensed_800ExtraBold,
  BarlowCondensed_900Black,
} from '@expo-google-fonts/barlow-condensed';
import { DMSans_400Regular, DMSans_600SemiBold } from '@expo-google-fonts/dm-sans';

export function useAppFonts(): boolean {
  const [loaded, error] = useFonts({
    BarlowCondensed_700Bold,
    BarlowCondensed_800ExtraBold,
    BarlowCondensed_900Black,
    DMSans_400Regular,
    DMSans_600SemiBold,
  });
  // Em erro, segue com fonte do sistema em vez de travar o app na splash.
  return loaded || !!error;
}
