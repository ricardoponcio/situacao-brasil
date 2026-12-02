# Instruções para agentes

- **Antes de qualquer coisa, leia `docs/DIARIO.md`** (decisões, estado atual, próximos passos).
- Ao fim de cada sessão de trabalho, **acrescente uma entrada no topo do diário**: o que foi feito, decisões e o
  porquê, problemas e próximos passos. Atualize `docs/ARQUITETURA.md` se a estrutura mudar.
- **Toda alteração de código sobe a versão** do `package.json` da raiz (aparece no rodapé). O
  `.githooks/pre-commit` barra o commit sem isso; não use `--no-verify`. Ficam de fora só `docs/`, `*.md` e os
  resumos das propostas (`apps/ingest/dados/`).
  - **Minor (x.y.0)**: muda o que a pessoa lê ou encontra no site (dado novo, assunto, número calculado de outro
    jeito, tela nova). Ganha entrada no changelog público (`apps/web/src/content/changelog.ts`, página
    `#/novidades`), em linguagem simples, no mesmo commit.
  - **Patch (x.y.z)**: ajuste de visual, configuração, coleta, build, correção por dentro. Só sobe o número, sem
    changelog.
- Público: brasileiro médio, incluindo quem tem pouca instrução. Linguagem simples, sem clubismo político.
- Toda fonte nova segue `docs/COMO-ADICIONAR-FONTE.md`. Nunca contorne bloqueios de acesso das fontes.
- Verificações: `npm run typecheck` (inclui `npm run changelog`), `npm run ingest -- --list`, `npm run build -w @sb/web`.
