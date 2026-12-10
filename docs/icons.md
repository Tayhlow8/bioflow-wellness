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
- `settings`: tinha duas cores no componente, mas a Nav Bar já o usava com uma cor só. Em 03/11 o componente passou a ter uma cor só e entrou no código.
- `user`: novo componente no Icon Set (03/11), tirado do ícone de Perfil da Nav Bar Cliente (Feather "user").
- `more-horizontal`: estava invisível no Figma (traço alinhado por dentro em círculos de 2px). Corrigido em 03/11 (traço centralizado) e reexportado. O "⋯" foi desligado nas 15 telas que o tinham ligado sem aparecer.
- Os ícones de status bar (signal, wifi, battery) não entram: no app usamos a barra de status do sistema.

## Novos em 10/12/2026
- `info`, `alert-triangle`, `alert-circle`: ícones do Hint Banner (Info/Accent, Warning, Danger). Feather, traço 2.
- `wifi-off`: aviso de modo offline (Hint Banner Accent na tela O1).
- `clock`: duração no WorkoutCard (16px).
- `utensils` e `calendar`: Nova dieta e Agendar consulta no SheetOption. Eram os ic/dieta e ic/consulta da página Screens; viraram ícones do Icon Set.
- Os componentes principais ficam na página "Status Bar" do Figma, junto dos outros ícones; o Icon Set mostra instâncias deles.
- Todos os ícones de 24px agora escalam o desenho quando a instância muda de tamanho. Para o traço acompanhar também (como no código), redimensione a instância pela escala (tecla K no Figma) em vez de mudar largura e altura.
