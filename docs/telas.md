# Telas no código

Como as telas do app estão organizadas (expo-router). As decisões de componentes ficam em `docs/tokens.md`.

## Rotas
```
app/
  _layout.tsx            Stack raiz (fontes, tema, StatusBar)
  index.tsx              redireciona para /gallery (por enquanto)
  gallery.tsx            /gallery — vitrine dos componentes
  em-breve.tsx           /em-breve?titulo=… — tela provisória para destinos que ainda não existem
  (treinador)/           abas do treinador (Nav Bar só aqui, regra do projeto)
    _layout.tsx          Tabs com a NavBar do DS como barra de abas
    inicio.tsx           /inicio — S4 Meus Treinos (pronta)
    biblioteca.tsx       /biblioteca — provisória
    alunos.tsx           /alunos — provisória (S5 no Figma)
    gestao.tsx           /gestao — provisória
```
- Os nomes das rotas das abas são as chaves de `TRAINER_TABS` (`inicio`, `biblioteca`, `alunos`, `gestao`).
- Telas provisórias usam `src/screens/PlaceholderScreen.tsx`: RootHeader nas abas, Header com voltar nas demais.

## Dados
- Por enquanto as telas usam dados de exemplo em `src/data/sampleTrainer.ts` (os mesmos números do Figma). Quando as consultas do Supabase existirem, elas substituem esses dados e trazem os estados de **carregamento** e **erro** (obrigatórios pela regra do projeto).
- Estado vazio já existe na S4: quando um filtro não tem treinos, aparece um Hint Banner com a mensagem.

## S4 Meus Treinos (/inicio) — 10/12/2026
- Figma: "Treinador · S4 Meus Treinos" (535:621).
- Componentes: RootHeader, StatCard ×3, Button (Large, fullWidth, ícone plus), SlotChip ×3 (filtro Todos / Publicados / Rascunhos, funciona), WorkoutCard (lista), HintBanner (vazio), NavBar (aba Início), BottomSheet (menu Criar novo).
- "Criar novo" abre o menu Criar novo (abaixo).
- Destinos do protótipo que ainda não existem no código abrem `/em-breve`: card → Detalhe do treino, sino → Notificações.

## Menu Criar novo — 10/12/2026
- Figma: "Criar novo (sheet)" (713:1607). Código: `src/screens/CreateNewSheet.tsx`, aberto pela S4.
- Não é uma rota: é um BottomSheet por cima da tela atual.
- As opções fecham o menu e, quando ele termina de fechar, abrem o destino. Por enquanto os três vão para `/em-breve`: Novo treino (setup), Nova dieta e Agendar consulta.

## Testar no navegador
`npm start` → **w** → `/inicio` (ou o botão "Abrir tela Início (treinador)" no topo da gallery).
