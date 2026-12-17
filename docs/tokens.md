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
- Button `fullWidth`: ~~limitado aos 344px do grid, centralizado~~ — mudou na rodada do Novo Treino: agora ocupa a largura do conteúdo (ver abaixo).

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

## Novo Treino, TemplateCard, Bottom Bar e margem 16 (10/12/2026)
- **Margem lateral das telas = 16** em todas. Alinha o conteúdo com o voltar e o título do Header. S2, S3 e S4 usavam 20 e mudaram no Figma; a S4 mudou no código. O menu que sobe de baixo continua com 20.
- **Button `fullWidth`** agora ocupa a largura do conteúdo, como o "Full Width" do Figma (antes parava em 344 e sobrava espaço dos lados).
- **TemplateCard** (`src/components/TemplateCard`, Figma 852:2248): card de "Começar de um modelo". Era feito à mão com raio 14 e ícone desenhado solto. (Correção: o quadrado do ícone estava certo. No Figma, uma cor com transparência ligada a variável mostra a transparência como "opacidade" do preenchimento — não era transparência dobrada.)
  - Agora segue o padrão dos cards: surface-2, borda border/subtle, raio 12, padding 12, espaço 8, título Title/md, detalhe Body/sm, ícone dumbbell 20 num quadrado 36 accent/subtle, largura 150.
  - Tipo "Criar do zero": fundo canvas, borda border/default, ícone plus num quadrado surface-2, texto fixo "Criar do zero / Comece em branco". Antes tinha outra altura e um "+" digitado.
  - Selecionado = borda accent. Escolha única (radio). Pressionado (só no código): surface-3 com borda accent/subtle.
- **Bottom Bar** (`src/components/BottomBar`, Figma 852:2274): rodapé fixo com a ação da tela. surface-1, linha no topo border/subtle, padding 12 em cima e 16 dos lados, 12 entre botões. Embaixo, a área segura do aparelho (mínimo 12); no Figma é o "Home Indicator" (22 + 12 = 34).
  - Substituiu os rodapés feitos à mão de S2, S3, Novo Treino, Montar Treino e Biblioteca vazia, que tinham dois desenhos diferentes. As ligações do protótipo nos botões foram mantidas.
- **FormSection** (`src/components/FormSection`, só no código): rótulo da seção em Label/sm + conteúdo 12 abaixo (chips em linha com quebra, 8 entre eles). Também dá nome ao grupo para leitor de tela. O aviso de erro segue o do Text Input (Body/sm vermelho, sem ícone).
- Os rótulos de seção do Novo Treino estavam sem estilo (DM Sans 10 solto) e passaram para **Label/sm**. O espaço rótulo → conteúdo e entre os cards era 10 e passou para **12**.
- **Text Input**:
  - A linha do rótulo agora abraça o texto (13px). No Figma ela só tem 20 quando o ícone ⓘ aparece, e o código ainda não tem esse ícone. Antes todo campo com rótulo ficava 7px mais alto que no Figma.
  - Com `multiline` (Observações), o campo tem duas linhas e o texto começa em cima.
- Botões com "+" digitado no texto viraram ícone + do Button no Figma: S2 "Adicionar exercício", S5 "Convidar aluno", Enviar Treino "Convidar novo aluno", Revisar Dieta "Adicionar refeição".
- No Figma, TemplateCard e Bottom Bar não contam a borda no layout ("strokes included in layout" desligado), para o padding medir 12 como nos outros cards.

## Montar Treino, menu do exercício e List Row de ação (10/12/2026)
- **Card do topo → SummaryCard** (`src/components/SummaryCard`, só no código; no Figma é um frame). Padding 14 → 12 e ganhou a borda border/subtle, como os outros cards. Mostra o **nome do treino** digitado no Novo Treino e "Modelo Full Body A · 6 exercícios" (ou "Treino em branco · N exercícios"). A contagem acompanha quando o treinador remove um exercício.
- "EXERCÍCIOS" estava sem estilo → **Label/sm**, com 12 até a lista e a contagem à direita (`FormSection` ganhou `trailing`).
- **Espaço entre ExerciseRows: 10 → 12**, no Montar Treino e no Detalhe do Treino.
- "+ Adicionar exercício" era um contorno feito à mão (borda 1.5, raio 10, 45px, "+" digitado). Virou **Button Secondary com ícone +**, largura total, como na S2. No protótipo, leva à S2.
- **Menu ⋯ do exercício** (desenho novo, 857:2307): menu que sobe de baixo com o nome do exercício e um grupo de List Rows: Editar séries e reps, Mover para cima, Mover para baixo, Remover do treino.
  - **List Row** ganhou **Tipo=Ação** e **Tipo=Ação destrutiva** (Default/Pressed): só o texto, sem seta; a destrutiva tem o texto em feedback/danger. No código: `<ListRow type="action" tone="danger" />`.
  - Reordenar é pelo menu por enquanto; arrastar fica para depois. A dica mudou para "Toque em ⋯ para editar, mover ou remover um exercício."
  - Remover tira na hora (o treino ainda é rascunho). "Mover para cima" fica desligado no primeiro exercício e "Mover para baixo" no último.

## Adicionar exercícios (biblioteca), ExerciseRow para escolher e Empty State (10/12/2026)
- A **S2 antiga** ("Exercícios", 535:619) mostrava os exercícios do treino com "Revisar e Publicar" — repetia o Montar Treino. Foi para a página **Archive**. As ligações que iam para ela agora vão para: Montar Treino → "Adicionar exercício" → **Adicionar exercícios**; S3 "Concluir" → Novo Exercício; Novo Exercício "Adicionar ao treino" e Detalhe do Treino "Editar treino" → Montar Treino. (A "Screen 1 · Criar Treino", antiga, ainda aponta para a S2 arquivada.)
- **Adicionar exercícios** (desenho novo, 860:2479, no lugar da S2): busca + "SUA BIBLIOTECA" com a contagem + lista para escolher + Bottom Bar (Dois) "Adicionar N exercícios" / "Criar exercício". O estado vazio é a "Biblioteca (vazia)" (751:1998).
- **ExerciseRow** ganhou a propriedade **Ação**: Menu (⋯, como antes) · Selecionar (círculo vazio, borda border/default 1.5) · Selecionado (círculo accent com check on-accent e borda accent no card) · No treino (badge Neutral/Border "No treino" no lugar do badge de vídeo; foto e textos a 40%; não dá para marcar). No código: `selection="unselected" | "selected" | "inWorkout"`.
- Busca: o campo feito à mão (39px na S2, 50px na Biblioteca vazia) virou **Text Input Medium** com ícone de busca, sem rótulo, nas duas telas.
- **Empty State** (`src/components/EmptyState`, só no código; no Figma é o bloco da Biblioteca vazia): círculo 76 accent/subtle com ícone 34, título Heading/sm, texto Body/sm, centralizados. O ícone desenhado solto virou o dumbbell do Icon Set e o espaço 14 virou **12**.
- No código, o botão de confirmar fica desligado com o texto "Selecione exercícios" quando nada está marcado (o texto explica o porquê). A busca ignora acento e maiúscula. Sem resultado: Hint Banner "Nenhum exercício com …".
- O treino em montagem fica num rascunho compartilhado (`src/state/workoutDraft.ts`): Novo Treino cria, Montar Treino e Adicionar exercícios leem e mudam. Até o Supabase, só em memória.

## Detalhe do Treino, AssignedStudentsCard e ExerciseRow só leitura (14/12/2026)
- A tela é **só de leitura**: os exercícios mudam no Montar Treino ("Editar treino"). Por isso as linhas usam a nova **Ação=Nenhuma** da ExerciseRow (sem ⋯). No código: ExerciseRow sem `onMenuPress` nem `selection`.
- **ExerciseRow agora abraça a altura do conteúdo** no Figma: 80 com ⋯ ou check (Menu, Selecionar, Selecionado), **76** sem (Nenhuma, No treino). Antes todas eram fixas em 80, e "No treino" ficava 4px mais alta que no código.
- **AssignedStudentsCard** (`src/components/AssignedStudentsCard`, Figma 863:2473): card de alunos do treino. Era feito à mão (raio 14, padding 12/14, "›" digitado). Agora segue o padrão dos cards: surface-2, borda border/subtle, raio 12, padding 12, 12 entre as partes.
  - Até 3 **Avatar Medium** (32), um 8px por cima do outro, com anel canvas de 2px por fora e círculo surface-3 (no card surface-2 o círculo surface-2 sumiria). No código: `<Avatar stacked />`.
  - Título Title/md, detalhe Body/sm (2 entre eles), seta chevron-right 20 em text/secondary.
  - Sem alunos (só no código): círculo surface-3 com o ícone users no lugar dos avatares.
- **Nível do treino → Badge Small Fill Accent** com o nome do nível ("Intermediário"). Era uma pílula feita à mão com "Nível 2".
- "EXERCÍCIOS" estava sem estilo → **Label/sm**, com a contagem à direita, como no Montar Treino. A lista tinha 4 exercícios para "6 exercícios": ganhou os 2 que faltavam.
- Espaço entre os blocos: 18 → **16**. O rodapé feito à mão virou **Bottom Bar (Dois)**: "Enviar treino" (Primary) e "Editar treino" (Secondary), com as ligações do protótipo mantidas.
- Exercícios ganharam o **descanso** ("4 séries · 10 reps · 60s desc."): `restSeconds` em `WorkoutExercise` e `formatExerciseDetail()` em `src/data/sampleTrainer.ts`, usado também no Montar Treino e no Adicionar exercícios.

## Novo Exercício, VideoUploadArea e ícones video/image (14/12/2026)
- **Séries, reps e descanso → Stepper** (− / +), cada um com rótulo Label/sm. Eram três Text Input Small lado a lado, menores que o campo do nome. Sem teclado e sem valor inválido: séries 1–10, reps 1–50, descanso 0–300 de 15 em 15 ("Sem descanso" no 0).
- **Grupo muscular → SlotChips** iguais aos do Novo Treino (Peito, Costas, Ombros, Braços, Pernas, Core), escolha única e opcional; tocar de novo desmarca. Era um Text Input livre.
- **VideoUploadArea** (`src/components/VideoUploadArea`, Figma 868:2475): área tracejada que abre o menu do vídeo. surface-2, borda tracejada border/default 1.5, raio 12, padding 24/16, ícone video 28 accent, título Title/md + detalhe Body/sm centralizados. Era um quadro feito à mão (raio 14, ícone desenhado solto) com dois botões lado a lado embaixo — a regra do Button não permite botões lado a lado.
  - No código o tracejado segue o padrão da plataforma (o React Native não deixa escolher o tamanho do traço; no Figma é 6/4). Pressionado (só no código): surface-3 com tracejado accent.
- **Menu do vídeo** (desenho novo, 868:2568): menu que sobe de baixo com duas SheetOption — "Gravar vídeo" (ícone video) e "Escolher da galeria" (ícone image). No protótipo levam à S3 Upload de Vídeo. No código abrem `/em-breve` por enquanto.
- **Ícones novos no Icon Set:** `video` (867:2478) e `image` (867:2483), do Feather. Também entraram como opção de ícone da SheetOption. SVGs em `design/icons/`; `icons.generated.ts` já foi regerado (`node scripts/generate-icons.mjs`, 29 ícones).
- **Rodapé → Bottom Bar (Dois):** "Adicionar ao treino" (Primary) e **"Salvar só na biblioteca"** (Ghost), no lugar de "Salvar rascunho", que não dizia o que acontecia. O rodapé feito à mão tinha padding 12/16/10/16 e 10 entre botões.
- "VÍDEO DO EXERCÍCIO" estava sem estilo → **Label/sm**. Espaço entre os campos: 18 → **20**, igual ao Novo Treino (formulários usam 20; telas de lista e detalhe, 16).

## S5 Alunos, StudentCard e Progress Bar em card (14/12/2026)
- **StudentCard** (`src/components/StudentCard`, Figma 872:2560): card de aluno. Eram cards feitos à mão (fundo surface-1, textos sem estilo, avatar lime de 44px, barra desenhada solta e frames de 100px de altura que abriam o vão grande da lista).
  - Status=**Ativo**: Avatar Large (40), nome Title/md, treino atual Body/sm, Badge Success/Fill "Ativo", seta 20; embaixo a **Progress Bar** "Esta semana" com a % das sessões da semana.
  - Status=**Pendente**: "Convite enviado", Badge Warning/Fill "Pendente", sem barra.
  - Padrão dos cards: surface-2, borda border/subtle, raio 12, padding 12, 12 entre as partes. O badge fica centralizado na linha do avatar.
- **Progress Bar em card surface-2:** a trilha vazia usa **surface-3** (em surface-2 ela sumia). No código: `<ProgressBar onCard />`.
- **Progress Bar no Figma:** o preenchimento da Contínua agora acompanha a largura (constraint Scale) e fica sempre em 60%. O Figma não deixa mudar o tamanho de uma camada dentro de instância, então a % por instância só existe no código. Instâncias da barra em outras telas podem ter mudado poucos pixels.
- **Avatares** da S5: o círculo lime feito à mão virou o **Avatar** do DS (Large, iniciais em text/primary com borda sutil; mostra a foto quando houver).
- **"Convidar aluno"** saiu do fim da lista e foi para o **topo**, como o "Criar novo" da S4: Button Large Primary com ícone +.
- Busca feita à mão → **Text Input Medium** com ícone de busca, sem rótulo. "SEUS ALUNOS" + "34 no total" (sem estilo) → **Label/sm** com a contagem à direita, 12 até a lista. Margem 20 → **16**; espaço entre os blocos 14 → **16**.
- Nos dados de exemplo, "Diego Rocha" fazia "Mobilidade Matinal", que é rascunho sem alunos na S4. No Figma e no código ele passou para "Full Body A".

## Enviar Treino, StudentCard para escolher e List Group (14/12/2026)
- **Enviar Treino** virou o passo de "revisar e enviar": o "Continuar" do Montar Treino agora leva a ela (Figma e código).
- **StudentCard ganhou "Ação"**: Nenhuma (como antes) · **Selecionar** · **Selecionado**, iguais à ExerciseRow do Adicionar exercícios: sem badge, seta e barra; círculo de check à direita (vazio com borda border/default 1.5 / accent com check on-accent) e borda accent no card quando selecionado. No código: `selection="unselected" | "selected"`. Substituiu a lista feita à mão com quadradinho de seleção.
- Só **alunos ativos** aparecem para receber treino; pendentes (convite não aceito) ficam fora.
- **Opções de entrega**: ficaram só "Notificar aluno agora" e "Disponível offline", como **List Rows com Toggle** num List Group. "Visível para o aluno" saiu (enviar um treino invisível contradiz o envio). As linhas feitas à mão tinham 100px de altura.
- As opções de entrega ficam **antes** da lista de alunos: com muitos alunos a lista é longa e as opções sumiriam lá embaixo.
- Card do topo → o mesmo do Montar Treino (SummaryCard): nome do treino em Heading/sm + "6 exercícios · ~45 min". Busca → Text Input Medium. "ENVIAR PARA" com a contagem de selecionados à direita. Rodapé → **Bottom Bar (Dois)**: "Enviar para N alunos" (desligado com "Selecione alunos") + "Agendar para depois" (Ghost).
- Header "Enviar Treino" → **"Enviar treino"** (títulos em caixa normal, como os outros). Saiu a linha embaixo do Header (só as telas raiz têm). Margem 20 → 16, espaços 14 → 16.
- **List Group no Figma** (Enviar Treino e menu do exercício): a borda não conta mais no layout, como no código (2 linhas = 97px).
- **Detalhe do Treino**: o terceiro avatar do card de alunos era "CD" (Carla, que está pendente) e virou "DR" (Diego).

## Aba Biblioteca (17/12/2026)
- **Tela nova no Figma: "Treinador · Biblioteca"** (877:2791). A "Biblioteca (vazia)" (751:1998) é, na verdade, o estado vazio do Adicionar exercícios.
- A Biblioteca guarda **só os exercícios gravados**; os treinos ficam no Início (Meus Treinos). Por isso o "Ver na Biblioteca" da Confirmação Tipo=Treino virou **"Ver treino"** (abre o Detalhe do treino enviado). A Confirmação de Dieta continua com "Ver na Biblioteca".
- Estrutura igual à S5: Root Header + linha, **"Novo exercício"** (Button Large Primary com +) no topo, busca (Text Input Medium), chips **Todos / Com vídeo / Sem vídeo**, "SUA BIBLIOTECA" com a contagem e a lista de **ExerciseRow Ação=Menu** (⋯).
- **Menu do exercício** (877:3174): Editar exercício · Gravar vídeo (**"Regravar vídeo"** quando o exercício já tem vídeo) · **Remover da biblioteca** (destrutiva). Remover tira só da biblioteca; os treinos que já usam o exercício ficam iguais.
- Biblioteca vazia: Empty State (haltere) "Sua biblioteca está vazia" + "Novo exercício".
- **Novo Exercício aberto pela Biblioteca**: não há treino em montagem, então o rodapé tem um botão só, "Salvar na biblioteca" (Bottom Bar Um). No Figma o Novo Exercício só tem o rodapé com dois botões.
- Protótipo: as abas Início ↔ Biblioteca ↔ Alunos agora navegam entre as três telas; "Novo exercício" → Novo Exercício; ⋯ do primeiro exercício → menu; "Ver treino" → Detalhe do Treino.

## Editar séries e reps (17/12/2026)
- **Desenho novo: "Treinador · Montar Treino · editar séries e reps"** (879:2832), aberto pelo "Editar séries e reps" do menu ⋯ do Montar Treino (protótipo ligado; "Salvar" volta ao Montar Treino).
- **Menu que sobe de baixo** com o nome do exercício (Heading/sm), três blocos "SÉRIES / REPS / DESCANSO" (Label/sm + Stepper, 12 entre rótulo e Stepper, 16 entre blocos) e o Button Primary Large "Salvar" na largura toda.
- Mesmos limites do Novo Exercício: séries 1–10, reps 1–50, descanso 0–300 de 15 em 15 ("Sem descanso" no 0). Os limites e formatos agora moram em `src/data/workoutOptions.ts` (`EXERCISE_LIMITS`, `formatSets`, `formatReps`, `formatRest`) e servem às duas telas.
- A mudança vale **só neste treino**: a biblioteca continua com o padrão do exercício. Exercício sem descanso definido (modelos de exemplo) abre com 60s.
- Sem campo de observação por enquanto.

## Editar exercício e VideoUploadArea "Com vídeo" (17/12/2026)
- **Tela nova: "Treinador · Editar Exercício"** (881:2890), aberta pelo "Editar exercício" do menu ⋯ da Biblioteca (protótipo ligado; "Salvar alterações" volta à Biblioteca). É o Novo Exercício preenchido: nome (Text Input no estado Filled), Steppers, grupo muscular marcado e a área do vídeo.
- **VideoUploadArea virou um set com "Estado"** (881:2889): **Vazio** (como antes: tracejado border/default 1.5, ícone video, "Adicionar vídeo") · **Com vídeo** (borda contínua border/subtle 1, ícone check, "Vídeo gravado" · "Toque para regravar ou trocar."). No código: `<VideoUploadArea hasVideo />`. O toque abre o mesmo menu do vídeo.
- **Rodapé com um botão só: "Salvar alterações"** (Bottom Bar Um). Remover continua no ⋯ da Biblioteca.
- Editar muda **só a biblioteca**: os treinos já montados ou enviados continuam com os valores deles (mesma regra do Remover).
- O nome pode continuar o mesmo; não pode repetir o de outro exercício da biblioteca.
- No código, Novo e Editar usam o mesmo formulário: `src/screens/ExerciseFormScreen.tsx` (rotas `app/novo-exercicio.tsx` e `app/editar-exercicio/[id].tsx`).
- Os 14 exercícios de exemplo ganharam grupo muscular (Abdominal Supra = Core, Crucifixo = Peito…), para a edição abrir com o chip marcado.

## Pendência conhecida
- **42% dos textos das telas (318 de 751) não usam text style** e têm fonte/tamanho fixos — os mais comuns: DM Sans SemiBold 14 (92×), Barlow Condensed Bold 16 (53×), DM Sans SemiBold 10/15/12. Ao implementar, **mapeie para o style mais próximo e sinalize** em vez de criar tamanho novo no código; o ideal é criar/aplicar os styles que faltam no Figma.
