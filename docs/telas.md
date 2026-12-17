# Telas no código

Como as telas do app estão organizadas (expo-router). As decisões de componentes ficam em `docs/tokens.md`.

## Rotas
```
app/
  _layout.tsx            Stack raiz (fontes, tema, StatusBar)
  index.tsx              redireciona para /gallery (por enquanto)
  gallery.tsx            /gallery — vitrine dos componentes
  em-breve.tsx           /em-breve?titulo=… — tela provisória para destinos que ainda não existem
  novo-treino.tsx        /novo-treino — Novo Treino (setup)
  montar-treino.tsx      /montar-treino?nome=…&modelo=… — Montar Treino (sem modelo = Criar do zero)
  adicionar-exercicios.tsx  /adicionar-exercicios — escolher exercícios da biblioteca
  novo-exercicio.tsx     /novo-exercicio?nome=… — criar exercício na biblioteca
  editar-exercicio/[id].tsx  /editar-exercicio/<id> — editar exercício da biblioteca
  enviar-treino.tsx      /enviar-treino — escolher alunos e enviar o treino do rascunho
  treino-enviado.tsx     /treino-enviado?id=…&alunos=… — confirmação (Treino enviado!)
  treino/[id].tsx        /treino/w1 — Detalhe do Treino
  (treinador)/           abas do treinador (Nav Bar só aqui, regra do projeto)
    _layout.tsx          Tabs com a NavBar do DS como barra de abas
    inicio.tsx           /inicio — S4 Meus Treinos (pronta)
    biblioteca.tsx       /biblioteca — Biblioteca de exercícios (pronta)
    alunos.tsx           /alunos — S5 Alunos (pronta)
    gestao.tsx           /gestao — provisória
```
- Os nomes das rotas das abas são as chaves de `TRAINER_TABS` (`inicio`, `biblioteca`, `alunos`, `gestao`).
- Telas provisórias usam `src/screens/PlaceholderScreen.tsx`: RootHeader nas abas, Header com voltar nas demais.
- **Margem lateral das telas: 16** (alinha com o voltar e o título do Header). O menu que sobe de baixo usa 20.
- Telas com ação fixa embaixo usam o `BottomBar` (rodapé com linha no topo e área segura do aparelho).

## Dados
- Por enquanto as telas usam dados de exemplo em `src/data/sampleTrainer.ts` (os mesmos números e modelos do Figma). As opções fixas do Novo Treino (grupos musculares, níveis, restrições) ficam em `src/data/workoutOptions.ts`. Quando as consultas do Supabase existirem, elas substituem esses dados e trazem os estados de **carregamento** e **erro** (obrigatórios pela regra do projeto).
- Estado vazio já existe na S4: quando um filtro não tem treinos, aparece um Hint Banner com a mensagem.

## S4 Meus Treinos (/inicio) — 10/12/2026
- Figma: "Treinador · S4 Meus Treinos" (535:621).
- Componentes: RootHeader, StatCard ×3, Button (Large, fullWidth, ícone plus), SlotChip ×3 (filtro Todos / Publicados / Rascunhos, funciona), WorkoutCard (lista), HintBanner (vazio), NavBar (aba Início), BottomSheet (menu Criar novo).
- "Criar novo" abre o menu Criar novo (abaixo).
- Tocar num card abre o Detalhe do Treino (`/treino/<id>`). O sino abre `/em-breve` (Notificações ainda não existe no código).

## Menu Criar novo — 10/12/2026
- Figma: "Criar novo (sheet)" (713:1607). Código: `src/screens/CreateNewSheet.tsx`, aberto pela S4.
- Não é uma rota: é um BottomSheet por cima da tela atual.
- As opções fecham o menu e, quando ele termina de fechar, abrem o destino: "Nova prescrição de treino" → `/novo-treino`; Nova dieta e Agendar consulta → `/em-breve`.

## Novo Treino (setup) (/novo-treino) — 10/12/2026
- Figma: "Treinador · Novo Treino (setup)" (750:1958). Aberto por Criar novo › Nova prescrição de treino.
- Componentes: Header (voltar), TextInput (nome; observações com duas linhas), FormSection, TemplateCard (rola para o lado), SlotChip (foco e restrições: várias escolhas; nível: uma, tocar de novo desmarca), BottomBar com Button "Continuar".
- Obrigatório: nome e um modelo ("Criar do zero" conta). Os avisos só aparecem depois de tocar em "Continuar" e somem assim que o campo é corrigido; o leitor de tela anuncia o que falta.
- "Continuar" abre `/montar-treino` levando o nome e o modelo. O formulário ainda não é salvo: os dados ficam só na tela até o Supabase.
- Ainda não tem: aviso ao sair com dados preenchidos.

## Montar Treino (/montar-treino) — 10/12/2026
- Figma: "Treinador · Montar Treino (modelo)" (758:2036) e o menu "Treinador · Montar Treino · menu do exercício" (857:2307).
- Recebe `nome` e `modelo` do Novo Treino. Com modelo, começa com os exercícios dele (`SAMPLE_TEMPLATE_EXERCISES`); sem modelo (Criar do zero), começa vazio com um aviso.
- Componentes: Header (voltar), SummaryCard (nome + "Modelo X · N exercícios"), FormSection com a contagem, ExerciseRow, Button Secondary "Adicionar exercício" (ícone +), HintBanner (dica que dá para fechar), BottomBar com "Continuar", BottomSheet com ListGroup de ListRow de ação (`src/screens/ExerciseMenuSheet.tsx`).
- ⋯ de cada exercício: Editar séries e reps (abre o menu de edição, ver abaixo), Mover para cima / para baixo (desligados no primeiro / último), Remover do treino (tira na hora). A ação acontece depois que o menu fecha; o leitor de tela anuncia mover e remover.
- "Adicionar exercício" abre `/adicionar-exercicios`. "Continuar" exige pelo menos um exercício e abre o Enviar Treino.
- ⋯ → "Editar séries e reps" abre o menu de edição (`src/screens/EditExerciseSheet.tsx`, Figma 879:2832): Steppers de séries, reps e descanso + "Salvar". Muda só este treino (`updateDraftExercise`); fechar sem salvar não muda nada.
- Os exercícios ficam no rascunho do treino (`src/state/workoutDraft.ts`), criado pelo Novo Treino. Aberto direto (URL, gallery), o Montar Treino cria o rascunho com `nome` e `modelo`.
- Também abre pelo "Editar treino" do Detalhe do Treino, com aquele treino no rascunho. Aí o card do topo mostra só a contagem ("6 exercícios").

## Adicionar exercícios (/adicionar-exercicios) — 10/12/2026
- Figma: "Treinador · Adicionar exercícios" (860:2479) e o estado vazio "Treinador · Biblioteca (vazia)" (751:1998). Substitui a S2 antiga (arquivada).
- Componentes: Header (voltar), TextInput (busca, ícone search), FormSection "SUA BIBLIOTECA" com a contagem, ExerciseRow com `selection`, HintBanner (sem resultado), EmptyState (biblioteca vazia), BottomBar com "Adicionar N exercícios" e "Criar exercício".
- Marca vários; os que já estão no treino aparecem com "No treino" e não dá para marcar. Confirmar põe os escolhidos no fim do treino, na ordem em que foram marcados, e volta para o Montar Treino.
- Busca ignora acento e maiúscula. "Criar exercício" abre o Novo Exercício; quando a busca não achou nada, o texto buscado já vem como nome.
- A biblioteca fica em `src/state/exerciseLibrary.ts` (começa com `SAMPLE_LIBRARY`, 14 exercícios, em ordem alfabética). Exercício criado no Novo Exercício aparece aqui na hora.
- Ainda não tem: arrastar para reordenar, aviso ao sair com mudanças.

## Detalhe do Treino (/treino/[id]) — 14/12/2026
- Figma: "Treinador · Detalhe do Treino" (735:1750). Aberto pelo WorkoutCard da S4 (`/treino/w1` … `/treino/w6`).
- Só leitura. Componentes: Header (voltar), título Heading/lg, Badge (nível) + "N exercícios · M min", AssignedStudentsCard, FormSection "EXERCÍCIOS" com a contagem, ExerciseRow sem ⋯, BottomBar com "Enviar treino" e "Editar treino".
- "Editar treino" carrega o treino no rascunho e abre o Montar Treino; "Enviar treino" também carrega e abre o Enviar Treino. Card de alunos e toque num exercício abrem `/em-breve` (Alunos do treino, Vídeo do exercício).
- Treino sem alunos (rascunho): "Nenhum aluno atribuído". Id que não existe: Empty State "Treino não encontrado".
- Os treinos vêm de `src/state/workouts.ts` (começa com os de exemplo de `getSampleWorkoutDetail` e recebe os enviados). Treino sem nível escolhido não mostra o badge.

## Novo Exercício (/novo-exercicio) — 14/12/2026
- Figma: "Treinador · Novo Exercício" (747:1869) e o menu "Treinador · Novo Exercício · menu do vídeo" (868:2568). Aberto pelo "Criar exercício" do Adicionar exercícios.
- Componentes: Header (voltar), TextInput (nome), FormSection + Stepper ×3 (séries, reps, descanso), SlotChip (grupo muscular, escolha única e opcional), VideoUploadArea, BottomSheet com SheetOption ×2, BottomBar com "Adicionar ao treino" e "Salvar só na biblioteca".
- Obrigatório: nome que ainda não exista na biblioteca (ignora acento e maiúscula). O aviso aparece depois de tocar num dos botões e some quando o nome é corrigido.
- O vídeo é opcional: sem ele, o exercício entra com o badge "Sem vídeo" (gravar depois). Gravar e escolher da galeria ainda abrem `/em-breve`.
- "Adicionar ao treino": salva na biblioteca, põe no fim do treino e volta direto ao Montar Treino (fecha também o Adicionar exercícios). "Salvar só na biblioteca": salva e volta para a lista do Adicionar exercícios.
- Ainda não tem: aviso ao sair com dados preenchidos, gravação e envio do vídeo.

## S5 Alunos (/alunos) — 14/12/2026
- Figma: "Treinador · S5 Alunos" (535:622). Aba Alunos do treinador.
- Componentes: RootHeader, Button (Large, ícone plus, "Convidar aluno"), TextInput (busca), SlotChip ×3 (Todos / Ativos / Pendentes, funcionam), FormSection "SEUS ALUNOS" com a contagem, StudentCard (lista), HintBanner (vazio ou busca sem resultado), NavBar (aba Alunos).
- A busca procura pelo nome e ignora acento e maiúscula; a contagem acompanha o filtro e a busca.
- "Convidar aluno", o sino e o toque num aluno abrem `/em-breve` (Convidar aluno, Notificações, Perfil do aluno).
- Dados de exemplo: `SAMPLE_STUDENTS` em `src/data/sampleTrainer.ts` (34 alunos, 5 pendentes; os 4 primeiros são os do Figma).
- Ainda não tem: carregamento e erro (entram com o Supabase); com muitos alunos, trocar a lista por FlatList.

## Enviar Treino (/enviar-treino) e Treino enviado — 14/12/2026
- Figma: "Treinador · Enviar Treino" (676:1299) e "Treinador · Treino Enviado" (714:1656, Confirmação Tipo=Treino).
- Abre pelo "Continuar" do Montar Treino e pelo "Enviar treino" do Detalhe do Treino; nos dois casos o treino está no rascunho. Sem rascunho (URL direta), mostra "Nenhum treino para enviar".
- Componentes: Header (voltar), SummaryCard, FormSection + ListGroup com 2 ListRow Toggle, FormSection "ENVIAR PARA" com TextInput (busca), StudentCard com `selection`, Button Secondary "Convidar novo aluno", BottomBar com "Enviar para N alunos" e "Agendar para depois".
- Lista só alunos ativos. Treino que já existe começa com os alunos dele marcados (eles recebem a versão nova).
- Enviar publica o treino em `src/state/workouts.ts` (novo entra no topo da S4; o editado é atualizado e soma os alunos), apaga o rascunho, fecha o fluxo inteiro e abre a confirmação por cima das abas. Voltar da confirmação cai no Início.
- Confirmação: mensagem com os primeiros nomes ("Ana e Bruno", "Ana, Bruno e mais 1") e o status conforme as chaves (notificados ou não, offline ou só online). "Ver treino" abre o Detalhe do treino enviado; "Acompanhar progresso", "Agendar para depois" e "Convidar novo aluno" abrem `/em-breve`.
- Duração de treino novo: estimativa de ~40 s por série + descanso (60 s quando não tem), arredondada a 5 min (`estimateDurationMinutes`).
- Ainda não tem: agendar envio, convite, envio de verdade (Supabase + notificação).

## Biblioteca (/biblioteca) — 17/12/2026
- Figma: "Treinador · Biblioteca" (877:2791) e "Treinador · Biblioteca · menu do exercício" (877:3174). Aba Biblioteca do treinador: só os exercícios gravados.
- Componentes: RootHeader, Button (Large, plus, "Novo exercício"), TextInput (busca), SlotChip ×3 (Todos / Com vídeo / Sem vídeo), FormSection "SUA BIBLIOTECA" com a contagem, ExerciseRow com ⋯, HintBanner (filtro ou busca sem resultado), EmptyState (biblioteca vazia), BottomSheet com ListRow Ação (`src/screens/LibraryExerciseMenuSheet.tsx`).
- Menu ⋯: "Editar exercício" abre `/editar-exercicio/<id>`; "Gravar vídeo" / "Regravar vídeo" abre `/em-breve`; "Remover da biblioteca" tira o exercício de `src/state/exerciseLibrary.ts` (os treinos que já usam ficam iguais).
- "Novo exercício" abre `/novo-exercicio?origem=biblioteca`: só o botão "Salvar na biblioteca", que salva e volta para a aba.

## Editar exercício (/editar-exercicio/[id]) — 17/12/2026
- Figma: "Treinador · Editar Exercício" (881:2890). Aberto pelo ⋯ da Biblioteca.
- Mesmo formulário do Novo Exercício (`src/screens/ExerciseFormScreen.tsx`), preenchido com o exercício: nome, Steppers, grupo muscular e a área do vídeo no estado "Com vídeo" quando ele já tem vídeo.
- Rodapé: só "Salvar alterações". Salva com `updateLibraryExercise` (a lista fica em ordem alfabética) e volta para a Biblioteca. Muda só a biblioteca.
- O nome não pode repetir o de outro exercício; o próprio nome pode ficar. Id que não existe: Empty State "Exercício não encontrado".

## Testar no navegador
`npm start` → **w** → `/inicio`, `/novo-treino`, `/montar-treino?nome=Teste&modelo=full-body-a`, `/adicionar-exercicios`, `/novo-exercicio`, `/treino/w1`, `/alunos` ou o fluxo inteiro: Início › Criar novo › Nova prescrição de treino › … › Enviar treino (ou os botões "Abrir tela…" no topo da gallery).
