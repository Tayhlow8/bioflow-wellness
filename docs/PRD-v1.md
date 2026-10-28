# BioFlow Wellness — PRD técnico v1 (Expo / React Native)

> Documento para orientar a construção no Cursor. Design de referência: arquivo Figma `26vKmcwMdrLsqfRZDWOsfi`; fluxos e critique: FigJam `rFz4q55T8YvV4oZDNdpW0U`.
> Itens marcados **[DECIDIR]** são decisões em aberto. **Antes de instalar qualquer pacote, confirme a versão estável atual** (Expo SDK, expo-router, etc.) — este documento não fixa versões de propósito.

## 1. Produto em uma frase

Hub onde personal trainers montam um espaço white-label (marca própria), gravam uma biblioteca de exercícios em vídeo e prescrevem treinos a alunos que executam **offline**, com confirmação de entrega dentro do app (sem WhatsApp como válvula de escape).

## 2. Princípios que guiam as decisões técnicas

1. **Offline-first é o diferencial.** O app precisa funcionar sem rede; a nuvem é consequência, não pré-requisito.
2. **Hub + skin.** Um app só (BioFlow Wellness). Na v1, o espaço do treinador muda apenas a **foto/logo**; as cores são sempre as do DS.
3. **Nada de "tudo opcional".** Campos que alimentam decisões (nome do treino, carga, esforço) são obrigatórios na UI **e** no banco.
4. **Loop fechado.** Todo envio tem status rastreável: enviado → entregue → visualizado → iniciado → concluído.
5. **Tudo via token.** Nenhum hex, tamanho ou fonte "cru" nos componentes.

## 3. Personas

- **Treinador** (Felipe Petrillo): cria espaço, biblioteca, treinos, envia a alunos, acompanha status e progresso.
- **Aluno** (Marina Souza): entra por convite, executa treinos, avalia, acompanha progresso.

## 4. Escopo da v1 — fatia vertical

**Dentro**

| Lado | Fluxo |
|---|---|
| Aluno | Convite → criar conta/login → onboarding (foto + termos, só 1º acesso) → Home (3 pilares) → Treinos → Executar Treino → Avaliar Treino (em lote) → Treino Concluído → Progresso → Perfil |
| Treinador | Criar conta/login → criar espaço → onboarding da biblioteca (inclui "gravar depois") → Biblioteca → Novo Exercício → Novo Treino (setup + modelos) → Montar Treino → Enviar Treino (+ confirmação) → Alunos / status de entrega |
| Transversal | Offline + sync, estados de erro/vazio, notificação de entrega |

**Fora (módulos futuros)**: Planilha Alimentar, Agenda de Consultas (integração de calendário), aba Gestão, Seus Serviços. Na Home o aluno vê os 3 pilares, mas Planilhas e Agenda aparecem como "em breve".

**Lacunas de design a fechar antes de codar a tela correspondente**: onboarding do treinador; login/criar conta do treinador; passo "atribuir a"; aba Biblioteca (com resultados); revisão de séries/reps; conexões de protótipo.

## 5. Arquitetura

### 5.1 Stack

- **App**: Expo (workflow gerenciado + development builds), TypeScript estrito, **expo-router**.
- **Backend**: Supabase (Auth, Postgres + RLS, Storage, Edge Functions para notificações).
- **Estado de servidor / dados**: camada local-first (ver 5.3). TanStack Query só para o que não for sincronizado.
- **Estado de UI**: Zustand (leve) — só estado efêmero (timer ativo, rascunho de formulário).
- **Validação**: Zod, com schemas compartilhados entre formulário e payload de sync.
- **Notificações**: expo-notifications + Edge Function disparada na criação de `assignments`.

### 5.2 Estrutura de pastas

```
app/                      # rotas (expo-router)
  (auth)/                 # convite, login, criar conta, onboarding
  (aluno)/(tabs)/         # Home · Progresso · Perfil   ← Nav Bar Cliente
  (aluno)/treino/[id]     # executar, avaliar, concluído (stack, SEM nav bar)
  (treinador)/(tabs)/     # Início · Biblioteca · Alunos · Gestão ← Nav Bar Treinador
  (treinador)/treino/...  # novo treino, montar, enviar (stack, SEM nav bar)
src/
  theme/                  # tokens.ts (gerado), ThemeProvider, useSpaceTheme
  components/             # primitivos e compostos do DS (1 pasta por componente)
  features/               # aluno/, treinador/, convite/, progresso/ ...
  data/                   # schema local, repositórios, sync engine, queue
  lib/                    # supabase client, notificações, vídeo
supabase/migrations/      # SQL versionado
```

**Regra de navegação (decisão de design):** Nav Bar só em telas raiz (Home, Progresso, Perfil / Início, Biblioteca, Alunos, Gestão). Fluxos lineares e telas de detalhe usam Header com voltar. No expo-router isso significa: `(tabs)` para raízes, `Stack` para o resto.

### 5.3 Offline-first

**Contrato**
- Toda escrita vai primeiro ao banco local e entra numa **fila de saída** (outbox); sincroniza quando houver rede.
- Todo id é **uuid gerado no cliente**; todas as tabelas têm `updated_at` e `deleted_at` (soft delete). Nada de DELETE físico.
- Resolução de conflito: **last-write-wins por linha** (`updated_at`), exceto `exercise_logs` e `workout_sessions` (só o aluno escreve — sem conflito prático).
- O aluno consegue **executar e avaliar um treino inteiro sem rede**; o status "concluído" sobe quando reconectar.
- Treinador: criar/editar treino e biblioteca offline; **enviar** exige rede para confirmar entrega (UI deve dizer isso claramente e enfileirar com estado "aguardando conexão").

**Estados de sincronização visíveis** (já desenhados como Offline/Sync O1–O5 no Figma): offline, sincronizando, pendente, erro, sincronizado.

**[DECIDIR] Motor de sync** — recomendação inicial: `expo-sqlite` + **PowerSync** (integração oficial com Supabase). Alternativa: WatermelonDB com adaptador de sync próprio (mais controle, mais código). Registrar a decisão como ADR em `docs/adr/0001-sync-engine.md` antes da primeira tela com dados.

**Vídeo offline**
- Aluno: baixar vídeos dos treinos atribuídos (expo-file-system), com cache, limite de espaço e expiração. Tela de treino mostra se o vídeo já está baixado.
- Treinador: upload em segundo plano com retomada; estado "gravar depois" (`video_pending`) é válido.
- **[DECIDIR] Hospedagem de vídeo**: Supabase Storage (simples, URLs assinadas) vs Mux/Cloudflare Stream (transcodificação e streaming adaptativo). Para o MVP, Storage + vídeo curto comprimido no dispositivo é suficiente; reavaliar com volume real.

### 5.4 White-label / tema

- Tokens do DS exportados do Tokens Studio → `src/theme/tokens.ts` (gerado, não editado à mão).
- Dark-only. Cor padrão de destaque: Volt `#C8FF57` (`accent/default`).
- **v1: o treinador não escolhe cores.** A única personalização do espaço é a **foto/logo** (trocável no perfil/espaço). Todos os tokens de cor são fixos.
- Não existe `accent_color` no schema nem override de tema. Se personalização de cor entrar numa versão futura, será uma migration nova + override de `accent/default` no `ThemeProvider` (com validação de contraste).

### 5.5 Dados

Schema em `supabase/migrations/0001_init.sql` (tabelas, RLS, RPCs `create_space` / `accept_invite` / `invite_preview`, policies de Storage, view `client_load_progress`). Resumo:

`profiles` · `spaces` · `space_members (role: trainer|client)` · `invites` · `exercises` · `workouts (is_template = modelos)` · `workout_exercises` · `assignments (status de entrega)` · `workout_sessions` · `exercise_logs (carga + esforço obrigatórios)`

Pontos de atenção:
- Aluno só lê treinos/exercícios **atribuídos a ele**; treinador lê tudo do espaço.
- Convite: a tela "Convite do Treinador" precisa de marca antes do login → RPC pública `invite_preview(token)`.
- Um aluno pode pertencer a vários espaços (vários treinadores no mesmo hub).
- Peso corporal = `load_kg = 0`.

## 6. Ordem de construção

| # | Marco | Entrega verificável |
|---|---|---|
| 0 | **Fundação** | Projeto Expo + TS + expo-router; Supabase local; migration aplicada; `.cursor/rules` no lugar; CI de lint/tipos |
| 1 | **Tokens e tema** | `tokens.ts` gerado; ThemeProvider (tema fixo) com logo do espaço; tela de "gallery" de componentes |
| 2 | **Primitivos** | Button (3 variantes × estados incl. foco), Badge, Text Input, Avatar, Header (task-flow + root), Status/Nav Bar |
| 3 | **Compostos** | Pillar Card, Exercise Card (concluído/próximo/ativo com timer **dentro** do card), List Row, Stepper |
| 4 | **Auth + convite + espaço** | Convite com marca do treinador → cadastro → vínculo ao espaço; treinador cria espaço |
| 5 | **Camada offline** | Banco local + outbox + sync de `assignments`/`workouts`; indicadores de estado |
| 6 | **Aluno: executar → avaliar → concluído** | Treino inteiro offline; avaliação em lote com carga/esforço obrigatórios |
| 7 | **Treinador: biblioteca → treino → enviar** | Upload de vídeo em background; envio com status de entrega visível |
| 8 | **Progresso** | View `client_load_progress` + gráfico semanal + evolução de carga |
| 9 | **Notificações + polimento** | Push de nova atribuição; estados vazios/erro; passada de plataforma (bottom sheet, calendário, player) |

Construir **primitivos antes de telas**, e tela só com componentes do DS.

## 7. Critérios de aceite (fluxos críticos)

**Executar treino (aluno)**
- Com o modo avião ligado, abrir treino baixado, executar todos os exercícios, avaliar e finalizar sem erro.
- Ao reconectar, `assignments.status = completed` e `workout_sessions`/`exercise_logs` aparecem para o treinador.
- Não é possível concluir um exercício sem carga e esforço.
- O timer é parte do Exercise Card ativo; não existe timer flutuante fora do card.
- Não há modal bloqueando a lista antes de o aluno ver o treino.

**Enviar treino (treinador)**
- Treino sem nome ou sem exercício não pode ser enviado.
- Após o envio, o treinador vê enviado → entregue → visualizado → iniciado → concluído sem sair do app.
- Sem rede, o envio fica "aguardando conexão" e não some silenciosamente.

**Convite**
- Token inválido/expirado mostra estado de erro com saída clara; token válido mostra a marca do espaço antes do login.
- Aceitar convite duas vezes é idempotente.

## 8. Riscos

- **Sync é a parte mais cara do projeto.** Subestimar leva a retrabalho em todas as telas com dados.
- **Vídeo**: tamanho, compressão e custo de armazenamento/egress crescem rápido; definir limite de duração/tamanho por exercício.
- **Distribuição**: Apple/Google exigem contas de desenvolvedor, privacidade e política de dados (dados de saúde/vídeo de alunos) — tratar LGPD cedo.

## 9. Decisões em aberto (resumo)

1. Motor de sync (PowerSync vs WatermelonDB) → ADR 0001.
2. Hospedagem de vídeo (Storage vs Mux/Cloudflare Stream).
3. Escopo exato de Planilha Alimentar e Agenda (pós-v1) e qual calendário integrar.
4. Telas pendentes de design listadas na seção 4.
