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

## Pillar Card (12/11/2026, revisado em 10/12/2026)
- A miniatura ainda tinha a borda tracejada de placeholder; agora é sólida (1.5, border/default, raio 8), igual à do Exercise Card.
- O Focus media 350×134 porque a borda de foco ficava por fora do card. Agora o card tem 344×128 em todos os estados e o anel é um overlay (2px accent, 3px de folga), como nos outros componentes. No código: `FocusRing`.
- Chevron passou de 24px para 20px, mesmo tamanho da List Row. Fica centralizado na vertical.
- Disabled usa o Badge Neutral/Border e opacidade 0.4.
- Hover existe só como estado visual (o app é touch); em uso real o card alterna Default ↔ Pressed.

## Progress Bar (10/12/2026)
- Os 8 segmentos da Segmentada tinham 30px fixos e paravam 47px antes do fim da barra (54px na tela de Agenda). Agora dividem a largura toda, com gap 8, igual à Contínua. A trilha da Contínua também acompanha a largura do container.
- O rótulo estava em DM Sans Medium 14 sem estilo (peso que o app não carrega). Passou a usar **Body/md**; o valor ("60%", "5/8") usa **Title/md**. O cabeçalho cresceu 4px (altura de linha 22).
- No código: `<ProgressBar value={0.6} />` (Contínua, 0 a 1) e `<ProgressBar variant="segmented" completed={5} total={8} />`. O texto da direita sai do valor; `valueLabel` troca se precisar. Tem `role="progressbar"` com mínimo, máximo e valor atual para leitores de tela, e a barra contínua anima a mudança em 200ms.

## Hint Banner (10/12/2026)
- Warning e Danger usavam o sino do Info (a descrição já marcava como provisório). Entraram no Icon Set **alert-triangle** (Warning) e **alert-circle** (Danger).
- O Info também usava sino, o mesmo ícone das notificações do cabeçalho. Trocado por **info** (círculo com i). As 4 telas que usam o Info atualizaram sozinhas; a de "Visível pro seu treinador" continua com o ícone de olho, que já tinha sido trocado à mão.
- Nova intent **Accent** (accent/subtle + borda e ícone accent/default), na mesma paleta do Badge. Na tela O1 Executar (Offline), o aviso "Você está offline · progresso salvo neste aparelho" era desenhado à mão (100px de altura para uma linha, raio 10). Virou Hint Banner Accent com o ícone novo **wifi-off**, sem X, e ficou com 44px.
- No código: `<HintBanner intent="accent" icon="wifi-off" message="…" />`. O X aparece quando há `onDismiss`. Ícone padrão por intent: info · info · check · alert-triangle · alert-circle.
- Acessibilidade: Warning e Danger são anunciados como alerta; os outros, como status. O X tem 24px no desenho e área de toque de 44px no código.
- Só no código: o X fica com opacidade 0.6 enquanto é pressionado (o Figma não tem esse estado).

## WorkoutCard (10/12/2026)
- Primeiro componente de prescrição. Vivia na página Screens com valores soltos; agora usa tokens: padding 12, raio 12, espaços 8 (blocos), 12 (meta) e 4 (ícone–texto). Fundo passou de surface-1 para **surface-2**, como os outros cards do DS (os cards de números da S4 seguem em surface-1).
- Título passou de DM Sans SemiBold 15 sem estilo para **Title/md**.
- Ícones desenhados à mão (cor fixa) viraram instâncias do Icon Set: `dumbbell` e o novo **`clock`** (16px) e `chevron-right` (20px), em text/secondary.
- Virou conjunto com **Status**: Publicado (Badge Success/Fill) e **Rascunho** (Badge Neutral/Border; o Fill neutro é surface-2 e sumiria no card), como os filtros da S4.
- O selo tinha um ajuste manual que o deixava com 21px; voltou aos 28px do Badge. Somando tudo, o card foi de 118 para 115px. As 3 instâncias da S4 acompanharam.
- No código: `<WorkoutCard title="…" exercises={6} durationMinutes={45} assignedCount={12} status="draft" onPress={…} />`. Os textos saem dos números, com plural certo; `assignedCount={0}` mostra "Ainda não atribuído".
- Só no código: pressionado e foco seguem o Pillar Card (surface-3 + borda accent/subtle; anel de foco), porque o Figma não tem esses estados para este card. Sem `onPress`, o chevron some.

## SheetOption (10/12/2026)
- Título passou de Label/lg (13px com letras espaçadas, estilo de rótulo em maiúsculas) para **Title/md**, como os outros cards.
- Medidas nos tokens: padding 16 (antes 14 em cima e embaixo), 4 entre título e subtítulo (antes 3), ícone 24 (antes 22), raio 16 e quadrado do ícone com raio 12 ligados às variáveis. A opção com uma linha foi de 72 para 76px.
- Ícones: os ic/* soltos saíram. Treino usa o **dumbbell** (o mesmo da aba Treinos e do WorkoutCard); os desenhos de dieta e consulta entraram no Icon Set como **`utensils`** e **`calendar`**; a seta virou `chevron-right`. ic/treino e ic/chevron ficaram sem uso e foram para a página Archive.
- A troca de ícone (prop Ícone) sugere dumbbell, utensils e calendar. A descrição falava em "círculo", mas o desenho é um quadrado com raio 12; a descrição foi corrigida.
- Na tela "Criar novo", o sheet cresceu e passava 18px do fim da tela. Agora ele fica ancorado embaixo e cresce para cima, mantendo os 34px de folga.
- No código: `<SheetOption icon="utensils" title="Nova dieta" subtitle="…" onPress={…} />`.
- Só no código: pressionado fica surface-3, como a List Row (o Figma não tem esse estado). Foco por teclado mostra o anel do DS.

## ExerciseRow (10/12/2026)
- Mesmo padrão dos outros cards: fundo **surface-2** (era surface-1), padding 12 (era 10), raio e espaços ligados às variáveis, título em **Title/md** (era DM Sans SemiBold 14 sem estilo).
- Altura fixa de 100px com 56px de conteúdo virou **altura pelo conteúdo: 80px**. As 10 linhas (Montar Treino e Detalhe do Treino) acompanharam.
- Virou conjunto com **Vídeo**: Com vídeo (Badge Success "Vídeo") e **Sem vídeo** (Badge Warning "Sem vídeo"), para exercícios criados para gravar depois.
- Ícones do Icon Set: `play` 24px (accent) na miniatura e `more-horizontal` 20px no menu, que bate com o "⋯" da dica da tela. O play desenhado à mão era preenchido; o do Icon Set é só contorno, como o resto dos ícones.
- No código: `<ExerciseRow title="Supino Reto" detail="4 séries · 10 reps" hasVideo={false} onMenuPress={…} />`. O ⋯ aparece com `onMenuPress` e tem área de toque de 44px; `onPress` deixa a linha inteira tocável (pressionado igual ao Pillar Card, só no código). Título e detalhe ficam em uma linha, com reticências.

## SlotChip (10/12/2026)
- O Selecionado tinha 36px e o Default 38px (só o Default tinha borda), então o chip pulava 2px ao ser tocado. Agora os dois têm borda de 1px (lime no selecionado) e **40px**.
- Medidas nos tokens: padding 12/16 (era 11/16) e **raio 12** (era 10).
- Os filtros desenhados à mão (pílulas de 32px, texto sem estilo) viraram SlotChip: S4 Meus Treinos (Todos/Publicados/Rascunhos), S5 Alunos (Todos/Ativos/Pendentes) e Montar Refeições (Todos/Proteínas/Carbos/Gorduras). Na S4, o contêiner dos filtros tinha 100px fixos e deixava um vão antes de "Seus treinos"; agora acompanha o conteúdo. Em Montar Refeições a fileira passou da largura da tela e vira rolagem lateral, como os modelos do Novo Treino.
- No mesmo passo, o WorkoutCard "Mobilidade Matinal" da S4 passou para Status=Rascunho; antes o selo tinha sido trocado à mão para Rascunho Neutral/Fill (invisível no surface-2).
- No código: `<SlotChip label="09:00" selected={…} onPress={…} />`. `selectionMode="multiple"` para grupos com várias escolhas (foco muscular, restrições): leitores de tela anunciam como caixa de seleção; o padrão (`single`) anuncia como opção de rádio. Área de toque de 44px.
- Só no código: pressionado fica surface-3 (Default) ou accent/pressed (Selecionado); o Figma não tem esse estado.

## Confirmação (10/12/2026)
- Tela de sucesso com Tipo = Treino / Dieta / Consulta. Os tipos mudam só textos e botões, então no código é uma tela só com props: `<ConfirmationScreen title="…" message="…" statusTitle="…" statusDetail="…" primaryAction={{ label, onPress }} secondaryAction={{ label, onPress }} />`.
- Título passou de Barlow 26px sem estilo para **Heading/lg** (28px). O card de status passou para surface-2, raio 12, padding 16, título **Title/md** e altura pelo conteúdo (100 → 76px). Os dois checks desenhados à mão viraram o `check` do Icon Set (32px no círculo, 20px no card).
- O segundo botão é **Ghost** (transparente, texto lime), não Secondary.
- Status Bar e indicador de início fazem parte do desenho no Figma; no app vêm do sistema, e a tela usa as margens de área segura.

## Botões em caixa normal (10/12/2026)
- O Button do Figma tinha o texto-padrão "INICIAR TREINO" e o código transformava todo rótulo em maiúsculas, mas as telas escrevem os botões em caixa normal ("Continuar", "Ver na Biblioteca"). Regra nova: **caixa normal**. O texto-padrão virou "Iniciar treino", o código não transforma mais em maiúsculas, e "PAUSAR" / "CONCLUIR TREINO" (Executar Treino e Exercise Card) viraram "Pausar" / "Concluir treino".

## Ícones redimensionados (10/12/2026)
- Vários ícones do Icon Set (check, chevron-right, more-horizontal, play, close, bell e outros) tinham o desenho preso ao canto: numa instância de 20px o desenho ficava fora do centro, e o ⋯ encostava na borda. Agora todos escalam com a instância (mesmo comportamento dos ícones novos), o que corrige os ícones redimensionados em todas as telas.
- Nas instâncias novas (WorkoutCard, SheetOption, ExerciseRow, Confirmação) o traço também acompanha o tamanho (1.33px em 16px, 1.67px em 20px), igual ao código. Nas instâncias antigas o traço segue com 2px; no código ele sempre escala.

## StatCard e tela Início (S4) (10/12/2026)
- Os cards de números da S4 (12 Treinos / 34 Alunos / 8 Publicados) eram feitos à mão (surface-1, Barlow 24px sem estilo, 100px fixos). Viraram o componente **StatCard**: surface-2, número em **Numeric/lg** (28px, accent), rótulo Body/sm, padding 12, raio 12, altura pelo conteúdo (80px). Em linha: `flex: 1` e espaço 8.
- Telas raiz usam **RootHeader** (regra do projeto): S4 Início e S5 Alunos trocaram o Header centralizado pelo RootHeader (título à esquerda + sino), no Figma e no código.
- "Olá, Felipe" passou de Barlow 26px sem estilo para **Heading/lg**.
- Button `fullWidth`: continua limitado aos 344px do grid, mas agora fica **centralizado** quando o espaço é maior (antes sobrava espaço só à direita).

## Menu "Criar novo" (Bottom Sheet) e ícone no Button (10/12/2026)
- **Token novo `background/overlay`** (preto 55%, primitivo `obsidian/overlay`): fundo escurecido atrás de menus que sobem de baixo e de diálogos. Antes era preto 55% digitado à mão no Figma.
- **BottomSheet** (`src/components/BottomSheet`): surface-1, cantos de cima radius-24, padding 12 em cima e 20 dos lados, espaço 12 entre puxador, título (Heading/sm) e conteúdo. Puxador 40×4, border/default, raio full.
  - O espaço entre as opções era 10px (fora da escala) e passou para **12** no Figma e no código.
  - Rodapé: no Figma são 34px, que é a área do indicador de início do iPhone. No código é a área segura do aparelho, nunca menos que 24.
  - Fecha tocando fora, tocando no puxador ("Fechar" para leitor de tela), arrastando para baixo, no voltar do Android, no Esc do navegador e no gesto de escape do VoiceOver.
  - Com "Reduzir movimento" ligado, abre e fecha sem animação.
  - Não rola: serve para menus curtos.
- **Button com ícone à esquerda**: o componente no Figma tinha as propriedades de ícone, mas nenhuma camada ligada a elas. Agora todas as variantes (menos Loading) têm o ícone, desligado por padrão: ligue **❖ Icon Leading** e escolha em **🡠 Icon Leading** (padrão: plus).
  - Tamanho 20 / 18 / 16 (Large / Medium / Small), espaço 12 até o texto, mesma cor do texto. O Large com ícone fica com 52px (o ícone tem 20, o texto 19), igual ao Loading.
  - No código: `<Button label="Criar novo" icon="plus" />`. Não escreva "+" no texto.
  - Ao trocar o ícone no Figma, a cor volta à original do ícone: pinte com a mesma cor do texto do botão.
  - Removidas do Button as propriedades soltas que não mexiam em nada (segundo "Label" e o par "Icon Trailing").
- **S4:** o botão "+  Novo Treino" virou **"Criar novo" com ícone +**, porque abre o menu com treino, dieta e consulta.

## Pendência conhecida
- **42% dos textos das telas (318 de 751) não usam text style** e têm fonte/tamanho fixos — os mais comuns: DM Sans SemiBold 14 (92×), Barlow Condensed Bold 16 (53×), DM Sans SemiBold 10/15/12. Ao implementar, **mapeie para o style mais próximo e sinalize** em vez de criar tamanho novo no código; o ideal é criar/aplicar os styles que faltam no Figma.
