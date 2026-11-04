import { Platform, type ViewStyle } from 'react-native';
import type { EffectToken } from './tokens';

// Figma drop shadow (effect style) → a shadow that follows the SHAPE of the content
// (an icon, a text), not its box. Figma's blur is a CSS blur radius; the platforms
// below take half of it (standard deviation / iOS shadowRadius).

function rgba(hex: string, alpha: number) {
  const value = Number.parseInt(hex.replace('#', ''), 16);
  return `rgba(${(value >> 16) & 255}, ${(value >> 8) & 255}, ${value & 255}, ${alpha})`;
}

export function dropShadowStyle(effect: EffectToken): ViewStyle {
  const color = rgba(effect.color, effect.opacity);
  const deviation = effect.blur / 2;
  return (
    Platform.select<ViewStyle>({
      // iOS: a layer shadow without background follows the alpha of what is drawn inside.
      ios: {
        shadowColor: effect.color,
        shadowOpacity: effect.opacity,
        shadowRadius: deviation,
        shadowOffset: { width: effect.x, height: effect.y },
      },
      android: {
        filter: [{ dropShadow: { offsetX: effect.x, offsetY: effect.y, standardDeviation: deviation, color } }],
      },
      default: { filter: `drop-shadow(${effect.x}px ${effect.y}px ${deviation}px ${color})` },
    }) ?? {}
  );
}
