# Instruções para agentes

- **Antes de qualquer coisa, leia `docs/DIARIO.md`** (decisões, estado atual, próximos passos).
- Ao fim de cada sessão de trabalho, **acrescente uma entrada no topo do diário**: o que foi feito, decisões e o
  porquê, problemas e próximos passos. Atualize `docs/ARQUITETURA.md` se a estrutura mudar.
- **Toda alteração de código ganha versão e entrada no changelog público** (`apps/web/src/content/changelog.ts`,
  aparece em `#/novidades` e no rodapé). Versão nova no topo + mesma versão no `package.json` da raiz, no mesmo
  commit. Texto para o público do site, em linguagem simples. y sobe com novidade visível; z com correção ou melhoria
  por dentro. O `.githooks/pre-commit` barra o commit sem isso; não use `--no-verify`. Ficam de fora só `docs/`,
  `*.md` e os resumos das propostas (`apps/ingest/dados/`).
- Público: brasileiro médio, incluindo quem tem pouca instrução. Linguagem simples, sem clubismo político.
- Toda fonte nova segue `docs/COMO-ADICIONAR-FONTE.md`. Nunca contorne bloqueios de acesso das fontes.
- Verificações: `npm run typecheck` (inclui `npm run changelog`), `npm run ingest -- --list`, `npm run build -w @sb/web`.
