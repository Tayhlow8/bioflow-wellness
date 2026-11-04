# Tokens do design system

`src/theme/tokens.ts` é **gerado**. Nunca edite à mão.

```
Figma (26vKmcwMdrLsqfRZDWOsfi)  →  design/figma-tokens.json  →  node scripts/generate-tokens.mjs  →  src/theme/tokens.ts
```

## Como atualizar
1. Mude o token **no Figma** (nunca só no código).
2. Reexporte as coleções para `design/figma-tokens.json` (Color Primitives, Color Tokens, Spacing, Radius, Grid e text styles). Peça ao Claude com o Figma MCP: "reexporte os tokens do Figma para design/figma-tokens.json".
3. Rode `node scripts/generate-tokens.mjs` e commite o JSON + o `tokens.ts`.

## Como usar
```tsx
import { useTheme } from '@/theme';

const { colors, spacing, radius, typography } = useTheme();
<View style={{ backgroundColor: colors.background.surface1, padding: spacing[16], borderRadius: radius[12] }}>
  <Text style={[typography.heading.md, { color: colors.text.primary }]}>Treino de hoje</Text>
</View>
```

- Só tokens **semânticos** de cor são exportados (`background`, `accent`, `text`, `border`, `feedback`). Os primitivos (Volt, Obsidian, Ink) ficam de fora de propósito.
- `spacing`, `radius`: `spacing[16]`, `radius[12]`, `radius.full`, `radius.none`.
- Cores com transparência vêm em hex de 8 dígitos (`#RRGGBBAA`), que o React Native aceita.
- `lineHeight` e `letterSpacing` já estão convertidos de % (Figma) para px (React Native).

## Decisões e limpeza feitas no Figma (28/10/2026)
- **Text styles são a fonte da verdade da tipografia.** A coleção `Text Variables` foi alinhada a eles (o modo Mobile não diverge mais) e a coluna "Mobile" da documentação de Typography também. As telas só usam Heading, Body e Label; Display e Numeric ainda não aparecem em tela.
- `Units typography/400` corrigido de 0 para 400; `radius o` renomeado para `radius 0`; nomes com espaço duplo limpos.
- Coleções antigas `Colors neutrals` e `Text` removidas. Os 5 divisores das telas que usavam `gray/Neutral 800` agora usam `border/default`; a paleta antiga foi para a página Archive.
- Sem token de hover: em mobile basta `accent.pressed`.
- Sem effect styles (sombras): intencional em dark UI; não improvisar.

## Button (29/10/2026)
- Criados no Figma os text styles `Button/lg`, `Button/md` e `Button/sm` (Barlow Condensed Bold 16/15/13, altura de linha automática, tracking 4%) e aplicados aos 45 rótulos do componente Button. Sem mudança visual: os valores já eram esses, só não estavam num style. No código: `typography.button.lg|md|sm`.

## Badge (03/11/2026)
- O Badge estava ligado a variáveis da biblioteca antiga (Padding, Gaps, Units remotas). Agora usa só tokens do BioFlow. Para manter o visual idêntico, entraram dois tokens novos: `radius 6` (cantos do Badge) e `spacing-2` (laterais do Badge Small). No código: `radius[6]` e `spacing[2]`.
- Cores renomeadas por função: Purple→Accent, Red→Danger, Green→Success, Yellow→Warning, Gray→Neutral. Blue foi removido (era igual ao Gray; o único uso, o badge "Online" da tela de consulta, virou Neutral sem mudar o visual).
- Ícones do Badge desligados por padrão.

## Avatar (03/11/2026)
- As iniciais do Avatar não usavam text style em 3 dos 4 tamanhos. Agora: XSmall e Medium → `Label/sm`, Large → `Label/md` (tracking 10% em vez de 12%, diferença de 0,2px) e Small → novo `Label/xs` (DM Sans SemiBold 9, 130%, 12%). No código: `typography.label.xs`.

## Nav Bar (03/11/2026)
- Treinador e Cliente agora seguem a mesma regra: abas de ponta a ponta (space-between). A Nav Cliente agrupava as abas no centro e, em 3 telas (Home, Progresso, Perfil), estava com 292px e deslocada (x=87); foi corrigida para largura total.
- Abas alinhadas pelo topo: a aba ativa é mais alta (tracinho verde), então centralizar fazia os ícones "pularem" 3,5px ao trocar de aba.
- As abas Biblioteca e Gestão ativas tinham largura fixa (81 e 78) e empurravam as outras; agora abraçam o conteúdo como as demais.
- Ícones: `users` na Nav do Treinador tinha corpos preenchidos só na instância (voltou a contorno, igual ao Icon Set); a casa da Nav Cliente era a do Feather e passou a ser a `home` do Icon Set; `settings` passou a ter uma cor só; `user` entrou no Icon Set.

## Profile Photo (03/11/2026)
- Não existia componente: Perfil e Onboarding (Foto) usavam um Avatar de 40px esticado (94 e 120) e o Edit Badge solto (33px esticado no Perfil, 14px no Onboarding). Agora existe o set **Profile Photo** (Avatars): Size Medium 96 / Large 120 × Tipo Foto / Iniciais. As duas telas usam instâncias dele.
- Sem foto: iniciais em `Heading/xl` (96) e `Display/lg` (120). O Onboarding (Foto) passou a mostrar esse estado.
- **Edit Badge** virou set: Small (14px, lápis 8) para o Avatar e Large (28px, lápis 14) para a Profile Photo. O Large tem anel de 2px em `background/canvas` para não sumir sobre as iniciais (mesmo surface-2).
- No código: `ProfilePhoto` com `onPress` vira botão ("Alterar foto" / "Adicionar foto") e mostra o selo; sem `onPress` é só imagem.

## Toggle Switch (03/11/2026)
- Hover On estava ligado à primitiva `volt/400`; agora usa `accent/pressed` (mesma cor, via token semântico).
- Foco: o anel estava a 2px do trilho; passou para 3px, como em Button, Icon Button e Text Input.
- Disabled: opacidade 0,45 → 0,4, igual aos outros componentes (Secondary/Ghost).
- No código: `role="switch"` com `aria-checked`; Espaço e Enter alternam no navegador; área de toque 44px de altura.

## List Row (03/11/2026)
- O toggle da linha era um desenho solto (bolinha branca, sem token); agora é uma instância do Toggle Switch. No Perfil a bolinha ficou escura, como no componente.
- A seta virou o `chevron-right` do Icon Set (20px, `text/secondary`), mesma aparência.
- Nova propriedade **State** com `Pressed` (fundo `surface-3`) nas linhas Chevron e Value. Na linha de Toggle, tocar em qualquer parte alterna o toggle (o próprio toggle mostra o toque).
- O cartão (surface-2, borda 1,5 `border/subtle`, cantos 12, divisória de 1px) continua montado na tela no Figma; no código é o `ListGroup`, que põe as divisórias sozinho.

## Stepper (03/11/2026)
- O botão − tinha uma moldura extra com fundo surface-3 (e 38px de altura); agora os dois botões são Icon Button Ghost Small, iguais. O Stepper passou de 54 para 52px de altura (8 + 36 + 8).
- No limite mínimo/máximo, o botão daquele lado fica desabilitado. No código: `min`, `max`, `step` e `format` (ex.: `${v} min`); o novo valor é anunciado pelo leitor de tela.

## Exercise Card (03/11/2026)
- Novo text style **Title/md** (DM Sans SemiBold 14/22) para títulos de card. O título do card usava Body/md com o peso trocado para Bold na mão. No código: `typography.title.md`. Os ~92 textos soltos em DM Sans SemiBold 14 nas telas podem passar a usar esse estilo.
- Primeiro efeito do DS: effect style **Glow/accent** (accent a 60%, blur 8, sem deslocamento), aplicado no check do exercício concluído. No código: `effects.glow.accent` + `dropShadowStyle()` (src/theme/effects.ts), que faz o brilho seguir o desenho do ícone em iOS, Android e web.
- No Completed, a linha principal não ocupava a largura toda e o check ficava 7px antes da borda; agora alinha com o indicador do Upcoming.
- Nas telas, 18 inputs têm uma sombra de outra biblioteca (preto a 4%, invisível no fundo escuro). Fica para revisar.

## Pendência conhecida
- **42% dos textos das telas (318 de 751) não usam text style** e têm fonte/tamanho fixos — os mais comuns: DM Sans SemiBold 14 (92×), Barlow Condensed Bold 16 (53×), DM Sans SemiBold 10/15/12. Ao implementar, **mapeie para o style mais próximo e sinalize** em vez de criar tamanho novo no código; o ideal é criar/aplicar os styles que faltam no Figma.
