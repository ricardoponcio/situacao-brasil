# Arquitetura

```
 fontes oficiais ──► apps/ingest ──► packages/storage (SQLite + data/raw) ──► apps/api ──► apps/web
 (IBGE, Câmara…)     processadores     registros + catálogo + brutos            só GET       views genéricas
```

## Princípios
1. **Toda entrada vira uma de três DTOs genéricas** (`packages/core/src/records.ts`):
   - `Observation`: valor numérico × período × território × dimensões
   - `Event`: algo que aconteceu (título, data, resultado, atores, links)
   - `Entity`: algo que existe ao longo do tempo (território, pessoa, mandato, órgão)
2. **Proveniência obrigatória** em todo registro: fonte, dataset, processador@versão, URL consultada, hora da coleta
   e hash do bruto.
3. **Documentação é dado** (`packages/core/src/catalog.ts`): `SourceManifest` (a fonte: órgão, licença, acesso,
   limitações) e `DatasetDescriptor` (o dado: explicação simples e técnica, unidade, polaridade, camada, view, cuidados).
4. **O front não conhece datasets.** Ele lê descriptors e escolhe a view pelo `view.type`.
5. **IDs determinísticos**: o mesmo dado de origem sempre gera o mesmo `id`, então recoletar é idempotente (upsert).

## Ingestão (`apps/ingest`)
- `framework/Processor.ts`: interface que o resto do sistema conhece.
- `framework/BaseProcessor.ts`: classe abstrata. Preenche a proveniência, valida contra o zod e descarta e relata
  registros inválidos (a execução fica `partial`).
- `framework/HttpClient.ts`: User-Agent honesto, espaçamento por host, novas tentativas, arquivamento do bruto.
- `framework/registry.ts`: auto-descoberta de `src/sources/*/index.ts`.
- `RunContext.storage`: acesso ao armazenamento para fontes com tabela própria ou que derivam números do que já
  foi gravado. Hoje só o `datasus` usa.
- **DATASUS** (`sources/datasus/`): FTP público (`basic-ftp`, sem proxy: FTP não passa pelo `HTTPS_PROXY`), arquivos
  `.dbc` baixados para o disco e lidos em fluxo, um registro por vez, com `node-pkware` (`dbc.ts`; o DBF da dengue
  descomprimido passa de GB e o servidor tem 1 GB de RAM) e transformados em contagens (`agregar.ts`) na tabela
  `datasus_contagens`: mortes e nascimentos por município × ano × grupo × faixa de idade × sexo; dengue também por
  mês. Nenhum dado pessoal é guardado. `datasus_arquivos` lembra cada arquivo (data da listagem + tamanho): só o que
  mudou é baixado de novo. Quando sai o arquivo final de um ano, o preliminar do mesmo ano é retirado. Cada coleta
  baixa por no máximo `--opt minutos=40`; a carga inicial (2015 em diante, uns 3,5 GB) se completa ao longo de várias
  coletas, dos anos mais recentes para os mais antigos. Os indicadores (taxas) são recalculados das contagens a
  cada coleta, com a população do IBGE (6579 + Censo 4709, `populacao.ts`).
- **INEP, IDEB** (`sources/inep-ideb/`): lê o link da edição mais recente na aba de resultados do Ideb e baixa as
  planilhas do Brasil e de regiões e estados (`.xlsx` dentro de `.zip`, lidos por `framework/xlsx.ts`). Lugar pelo
  nome (`territorios.ts`, com os apelidos da planilha: "M. G. do Sul"...). Rede Total.
- **Certificados intermediários** (`framework/certificados/`): servidores oficiais que não enviam o intermediário
  (hoje o `download.inep.gov.br`). O `HttpClient` acrescenta esses certificados públicos às autoridades do Node
  ao ser criado; a verificação continua ligada.
- **Ipeadata** (`sources/ipeadata/`): processador configurável por série (`series.ts`), como o SIDRA. Hoje: IDHM e
  as suas três dimensões.
- **PNUD** (`sources/pnud-hdr/`): IDH de todos os países. Países com código ISO alfa-3 (o Brasil continua "1"); os
  grupos da ONU (Mundo, América Latina...) usam o nível `grupo`. A posição oficial vai em `dimensions.posicao`.
- `framework/Runner.ts`: grava catálogo e registros em lotes, e o log de execução em `runs`.
- CLI: `npm run ingest [-- <fonte...>] [--list] [--opt chave=valor]`. Antes das fontes, importa os resumos de
  `apps/ingest/dados/resumos-propostas.json` e grava o catálogo (manifestos e descriptors) de **todas** as fontes:
  texto, frase e legenda novos valem assim que o deploy sobe, sem esperar a coleta de cada fonte.
- **Resumos das propostas** (`src/propostas/`), fora da coleta regular, rodados à mão na máquina do autor:
  - `npm run textos [-- --limite N --refs A,B --refazer]`: baixa o PDF oficial de cada proposta citada nos registros
    (Câmara `urlInteiroTeor`, Senado `documento.url`), extrai com `pdftotext` e guarda só os artigos (corta a
    justificação e a exposição de motivos). Um texto por proposta e Casa.
  - `npm run resumos [-- --limite N --paralelo N --modelo haiku]`: título e descrição em linguagem simples, pelo
    `claude -p` (assinatura do autor, sem ferramentas, numa pasta vazia). Texto já resumido na mesma
    `VERSAO_PROMPT` não é refeito. No fim exporta tudo para o JSON versionado, que leva os resumos ao ar no push.

## Armazenamento (`packages/storage`)
Tabelas: `sources`, `datasets`, `records` (payload JSON + colunas extraídas para filtrar), `runs`, `raw_blobs`,
`propostas_textos` (texto oficial por proposta e Casa; só existe onde `npm run textos` rodou) e `propostas_resumos`
(chave: hash do texto resumido).
Brutos em `data/raw/<sha256>`. A pasta `data/` fica fora do git e é recriada pela ingestão.
`RawStore.save(..., { keep: false })` registra só a identidade do bruto (endereço, sha256, tamanho), sem o conteúdo:
serve a arquivos grandes que a origem mantém (DATASUS final). `RawStore.saveFile` faz o mesmo a partir de um
arquivo no disco (`tempPath()`), sem carregar na memória. Nesses, `/api/raw/:hash` responde 410 com o endereço
para baixar e conferir o hash; `?info` diz `kept: false`.
Tabelas `datasus_arquivos` e `datasus_contagens`: ver a seção de ingestão.

## API (`apps/api`, porta 3101)
| rota | o quê |
|---|---|
| `GET /api/sources` | manifestos + datasets + última execução |
| `GET /api/sources/:id` | idem + histórico de execuções |
| `GET /api/datasets?theme=&layer=` | descriptors + estatísticas |
| `GET /api/datasets/:id` | descriptor + fonte + estatísticas |
| `GET /api/datasets/:id/records?level=&territory=&from=&to=&order=&limit=` | registros de qualquer tipo |
| `GET /api/propostas/:ref` | eventos de todas as fontes sobre uma proposta (`subject.ref`), do mais antigo ao mais recente |
| `GET /api/resumos?refs=A,B` | resumos em linguagem simples (IA) das propostas pedidas, um por versão do texto |
| `GET /api/feed?limit=` | eventos de todas as fontes, mais recentes primeiro |
| `GET /api/raw/:hash[?info]` | resposta bruta exatamente como veio da origem |

## Front (`apps/web`, porta 5173, proxy de /api)
- **Camadas** (a tela faz o mínimo de regra; a regra fica testável sem React):
  - `controllers/`: TypeScript puro, sem React. Toda regra de negócio: agrupar votações por proposta e juntar
    apensados, situação atual, vetos (`propostas.ts`); variação, melhorou/piorou, períodos e comparação do gráfico
    (`series.ts`); indicador de cada assunto e ordem na página (`assuntos.ts`); fontes, auditoria, tabela e
    calendário (`registros.ts`); frases de resumo (`summarize.ts`).
  - `hooks/`: buscam na API (`lib/api.ts`) e entregam o resultado já passado pelos controllers
    (`useDatasets`, `useSummary`, `usePropostas`, `useSeries`).
  - `components/`: peças de tela reaproveitáveis. `ui.tsx` tem as genéricas (Section, Card, BackLink, Segmented,
    ExternalLinks, BulletList/TextList, Facts, Table, LazyDetails, Async, Pill). As de domínio ficam por pasta:
    `propostas/`, `series/`, `assuntos/`, `dados/`, `fontes/`.
  - `views/`: só o registro de cada `view.type` (consulta + componente). `pages/`: montam as peças de uma rota.
- `views/registry.tsx`: `ViewType → { query(), component }`. `DatasetView` renderiza qualquer dataset.
- Views atuais: `timeseries` (número em destaque + variação em linguagem simples + gráfico), `feed` e `table`.
  Na página do dado, a `timeseries` tem botões de período (6 meses a 10 anos) e "Comparar com" regiões e estados
  (até 3 linhas além do Brasil), conforme `descriptor.territories`. Quando o recorte está em outro dataset
  (`territories.datasetId`, ex.: desemprego mensal → `desocupacao-trimestral`), a comparação usa esse dataset,
  inclusive para o Brasil. Lista de regiões e estados com o código do IBGE: `lib/territories.ts`. Com os níveis `pais`
  e `grupo`, a lista vem dos dados (o que a fonte tem no ano mais recente). Período "Tudo" para séries longas.
  `view.options.ranking = { level, title, intro }` mostra o ranking (`components/series/Ranking.tsx`), um acordeão
  que só busca quando é aberto: o Brasil com 5 acima e 5 abaixo, mais em cada direção e "+ comparar" em cada linha.
- **Leitura em camadas** (profundidade progressiva):
  1. Início: "O Brasil em uma tela", uma linha por assunto em blocos (`config/inicio.ts` → `HOME_BLOCKS`,
     `controllers/assuntos.ts` → `homeBlocks`, `components/assuntos/Inicio.tsx` → `HomeRow`): pergunta, número, o que
     ele diz, tendência e variação em um ano. As frases de cada assunto (`BriefLine`) abrem num `<details>` no fim.
  2. Assunto (`#/assunto/:id`, definido em `config/topics.ts`, agrupado por `theme`): resumo no topo com um cartão
     por indicador (`components/assuntos/Resumo.tsx`), menu dos grupos preso no alto, e cada grupo conforme
     `TopicGroup.mode`: `juntos` (um gráfico com todas as linhas, `components/assuntos/Juntos.tsx`, com botão "um por
     vez"), `lado-a-lado` ou um embaixo do outro. Nomes curtos em `Topic.names`. O aviso dos presidentes aparece uma
     vez no fim da página (o de cada gráfico some via `.topic-page .gov-note`). `#/assunto/:id/:dataset` desce até o
     indicador (abas, quando o assunto tem `tabs`).
  - Variação em um ano (`controllers/series.ts` → `yearChange`, em `Summary.year`, desenhada por `YearChip`): o último
    valor contra o do mesmo período um ano antes (ou a edição anterior, no bienal); verde/vermelho pela `polarity`.
  - Anos sem pesquisa: `withGaps` (em `toPoints`) põe um ponto vazio onde falta edição numa série anual/bienal, e o
    `LineChart` liga as pontas tracejado.
  3. Dado (`#/dados/:id`): frase, gráfico, explicação e cuidados; ficha técnica e auditoria recolhidas
  - Proposta (`#/proposta/:ref`, `pages/PropostaPage.tsx`): situação atual, veto e linha do tempo juntando
     Câmara, Senado e vetos
  4. Fontes / Fonte: manifesto, limitações, histórico de coletas
- `controllers/summarize.ts`: gera as frases a partir de `descriptor.summary` (template + faixas + comparação com o histórico).
- `components/ReadWith.tsx`: aviso "leia junto" a partir de `descriptor.readWith` (nenhum número aparece sozinho
  quando existe um par que muda a leitura).
- `config/topics.ts` → `modules`: blocos editoriais por assunto. Hoje existe `processo-legislativo`
  (`content/legislativeProcesses.ts` + `components/ProcessFlow.tsx`, montado em `components/assuntos/Modulos.tsx`).
- `lib/api.ts` passa descriptors pelo schema zod do core (os padrões se aplicam a dados gravados por versões antigas).
- Eventos com assunto (`Event.subject`) podem trazer `subject.status` ("agora" e "próximo passo", com o texto oficial).
  A tradução da situação de cada origem fica na coleta (ex.: `sources/camara-votacoes/status.ts`); o front só exibe.
  Quando a proposta da Câmara está no Senado, a coleta da Câmara consulta o Senado (`sources/senado/api.ts`,
  `findFromCamara`) e usa `senadoStatus` (`sources/senado/status.ts`), compartilhado com a fonte `senado`.
- `DatasetDescriptor.nextRelease` liga um indicador a um dataset de calendário (eventos futuros com `attributes.chave`).
  O componente `NextRelease` mostra "Próximo dado: dd/mm/aaaa" abaixo do valor. Datasets de apoio, como o
  calendário, usam o tema `referencia` e não aparecem nos assuntos.
- **Chave comum da proposta** (`subject.ref`, `packages/core/src/proposition.ts`): a identificação na Casa onde a
  proposta começou ("PL-2162-2023"), que o Senado publica em `identificacaoProcessoInicial`. Câmara, Senado e vetos
  gravam a mesma chave (num veto, a do projeto vetado; PLV aponta para a MPV). PEC e PDL têm numeração separada em
  cada Casa e ganham o sufixo `-cd`/`-sf`. O storage indexa `json_extract(payload, '$.subject.ref')`. Os cards
  mostram o veto do projeto (`VetoNote`, lendo o dataset `congresso-vetos`) e o link para a página da proposta.
- Listas de propostas (`SubjectFeed`) mostram 8 assuntos e um botão "Mostrar mais".
- Resumos (`components/Resumo.tsx`): o card e a página da proposta usam o título simples no lugar da ementa e mostram
  a descrição com o aviso de IA e o link do PDF. Escolhe a versão da Casa do card (na página, da Casa do último
  evento); sem resumo, continua a ementa.
- Recortes: só Brasil, regiões, estados e países. Município fica de fora até a coleta garantir cobertura completa.
- Presidentes nos gráficos: `content/presidentes.ts` (lista com datas e fonte) → `controllers/presidentes.ts`
  (`governosNoPeriodo`) → `LineChart` `periods` (faixas, linha na troca, nome no alto). Só na página do dado
  (`ChartExplorer`), com o botão "Mostrar presidentes". Novo mandato: atualizar a lista à mão.
- `lib/api.ts`: cache em memória por URL (vários componentes pedem os mesmos registros).

## Versão e changelog público
- A versão é a do `package.json` da raiz. O `vite.config.ts` a injeta no front (`__APP_VERSION__`) junto com a hora
  do build (`__BUILD_DATE__`, que é a da publicação, porque o build roda no servidor a cada push); o rodapé mostra
  as duas.
- `apps/web/src/content/changelog.ts` (`RELEASES`, a mais nova no topo) só tem versões minor (x.y.0): o que mudou no
  que a pessoa lê. A página `#/novidades` lista tudo. Patch (ajuste de visual, configuração, coleta) não entra.
- `scripts/changelog.ts` confere formato, ordem e que a minor do `package.json` tem entrada no changelog
  (`npm run changelog`, dentro do `typecheck`, que roda também no build do servidor). Com `--staged`, roda no
  `.githooks/pre-commit`: commit que muda código sem subir a versão é barrado, e minor nova sem entrada no changelog
  também. O `npm install` ativa os hooks (`prepare` → `git config core.hooksPath .githooks`).

## Produção (`monitor.pensebrasil.com.br`)
- `Dockerfile` (estágios `deps` → `check` → alvos `node` e `web`) e `docker-compose.yml`: `api` + `ingest` (mesma
  imagem, alvo `node`) e `web` (nginx, alvo `web`, porta 8090), sobre o volume `data`. O `ingest` recoleta tudo a cada `INGEST_INTERVAL` s (padrão 6 h).
  `INGEST_HTTPS_PROXY` (opcional) faz a coleta sair por um proxy HTTP: algumas fontes (o IBGE) recusam conexão de
  servidor fora do Brasil. `NO_PROXY` (padrão `hdr.undp.org`, via `INGEST_NO_PROXY`) lista os sites que o proxy não alcança e vão direto. O nginx resolve o nome `api` a cada requisição (o IP muda quando a API reinicia).
- O servidor acompanha a `main` e reconstrói as imagens a cada push. O typecheck roda no build: se falhar, nada muda
  no ar.

## Extensões previstas
- **Processadores derivados** (por exemplo, nota por camada): leem registros do storage e emitem novos registros
  com proveniência apontando para os de origem.
- **Outras views**: mapa (choropleth por UF/município), comparação de territórios, linha do tempo de mandatos.
