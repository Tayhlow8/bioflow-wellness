# Ícones do design system

`src/components/Icon/icons.generated.ts` é **gerado**. Nunca edite à mão.

```
Figma (componentes de ícone)  →  design/icons/*.svg  →  node scripts/generate-icons.mjs  →  src/components/Icon/icons.generated.ts
```

## Como usar
```tsx
import { Icon } from '@/components/Icon';

const { colors } = useTheme();
<Icon name="chevron-left" size={20} color={colors.text.primary} />
```

- O gerador troca as cores fixas do SVG por `currentColor`; a cor vem sempre de um token pela prop `color` (padrão: `text.primary`).
- Os ícones são desenhados numa grade de 24px e escalados para o tamanho do slot (24, 20, 18, 14).
- Ícone é decorativo: quem dá o nome acessível é o controle em volta (ex.: `IconButton` exige `accessibilityLabel`).
- Não use bibliotecas de ícones (Feather, Ionicons…) direto no código: os ícones do Figma são "adaptados" e alguns são próprios (dumbbell, library, users…).

## Como adicionar ou atualizar um ícone
1. Crie/edite o componente de ícone no Figma (grade 24px, uma cor só).
2. Exporte o SVG para `design/icons/<nome>.svg`. Peça ao Claude com o Figma MCP.
3. Rode `npm run icons` e commite o SVG + o `icons.generated.ts`.

## Pendências (03/11/2026)
- `settings` tem duas cores no Figma (trilhos em `ink/200`, botões em `text/primary`), então ficou fora por enquanto. Decidir na Nav Bar: uma cor só, ou o componente aceitar cor secundária.
- `more-horizontal`: estava invisível no Figma (traço alinhado por dentro em círculos de 2px). Corrigido em 03/11 (traço centralizado) e reexportado. O "⋯" foi desligado nas 15 telas que o tinham ligado sem aparecer.
- Os ícones de status bar (signal, wifi, battery) não entram: no app usamos a barra de status do sistema.
