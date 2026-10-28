# BioFlow Wellness — app (Expo / React Native)

Repositório do app BioFlow Wellness. Por enquanto ele tem só a **base de handoff** (documentação, banco, regras do Cursor e tokens). O código do app Expo ainda vai ser criado — veja "Primeiros passos".

## O que tem aqui

| Pasta / arquivo | Para quê |
|---|---|
| `docs/PRD-v1.md` | Escopo da v1, arquitetura, ordem de construção, critérios de aceite. **Leia primeiro.** |
| `docs/tokens.md` | Como os tokens do Figma viram código e o que foi limpo no Figma. |
| `.cursor/rules/` | Regras que o Cursor segue automaticamente (stack, tokens, offline-first, Supabase). |
| `supabase/migrations/0001_init.sql` | Banco de dados: tabelas, permissões (RLS), convite, progresso. |
| `design/figma-tokens.json` | Snapshot dos tokens exportados do Figma. |
| `scripts/generate-tokens.mjs` | Gera `src/theme/tokens.ts` a partir do JSON. |
| `src/theme/` | Tema do app: tokens gerados, `ThemeProvider`, fontes. |

Figma: design `26vKmcwMdrLsqfRZDWOsfi` · FigJam `rFz4q55T8YvV4oZDNdpW0U`.

## Primeiros passos

1. Descompacte esta pasta onde guarda projetos (ex.: `Documentos\bioflow-wellness`) e abra-a no Cursor (**File → Open Folder**).
2. Ela já é um repositório git com um primeiro commit. Para subir ao GitHub: no Cursor, painel **Source Control → Publish Branch** (ou crie um repo vazio no GitHub e siga as instruções de "push an existing repository").
3. Peça ao Cursor (modo Agent) o primeiro passo do PRD:

   > Leia `docs/PRD-v1.md` e as regras em `.cursor/rules`. Crie o app Expo com TypeScript estrito e expo-router **dentro deste repositório**, sem apagar nem sobrescrever `docs/`, `supabase/`, `.cursor/`, `design/`, `scripts/` e `src/theme/`. Confirme a versão estável atual do Expo antes de instalar. Configure o alias `@/` para `src/`, instale as fontes conforme `src/theme/fonts.ts`, envolva o app no `ThemeProvider` e crie uma tela "gallery" vazia usando os tokens. Não implemente telas ainda.

4. Antes de qualquer tela com dados, registre a decisão do motor de sync em `docs/adr/0001-sync-engine.md` (ver PRD, seção 5.3).

## Atualizar tokens

Mude no Figma → reexporte para `design/figma-tokens.json` → `node scripts/generate-tokens.mjs`. Nunca edite `src/theme/tokens.ts` à mão.
