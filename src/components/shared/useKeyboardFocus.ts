import { useState } from 'react';
import { Platform, type NativeSyntheticEvent, type TargetedEvent } from 'react-native';

// On web, only keyboard focus (:focus-visible) shows the ring, not a click.
function isKeyboardFocus(event: NativeSyntheticEvent<TargetedEvent>): boolean {
  if (Platform.OS !== 'web') return true;
  const target = event.nativeEvent.target as unknown as { matches?: (selector: string) => boolean };
  return target.matches?.(':focus-visible') ?? true;
}

export function useKeyboardFocus() {
  const [focused, setFocused] = useState(false);
  return {
    focused,
    onFocus: (event: NativeSyntheticEvent<TargetedEvent>) => setFocused(isKeyboardFocus(event)),
    onBlur: () => setFocused(false),
  };
}
