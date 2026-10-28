import { createContext, useContext, type ReactNode } from 'react';
import { tokens, type Tokens } from './tokens';

// v1: tema FIXO (dark-only). O treinador personaliza apenas a foto/logo do espaço,
// que NÃO passa por aqui. Não crie override de cor por espaço sem pedido explícito.
const ThemeContext = createContext<Tokens>(tokens);

export function ThemeProvider({ children }: { children: ReactNode }) {
  return <ThemeContext.Provider value={tokens}>{children}</ThemeContext.Provider>;
}

export function useTheme(): Tokens {
  return useContext(ThemeContext);
}
