# Diário do projeto

Registro cronológico de decisões, motivos e estado. **Entradas novas vão no topo.**
Serve para (1) retomar contexto depois de um clear de sessão e (2) mostrar no futuro o caminho tomado.

Formato de cada entrada: data · o que foi feito · decisões (com o porquê) · problemas em aberto · próximos passos.

---

## 2026-12-18 · Sessão 33: início em lista e páginas de assunto reorganizadas

### O que foi feito
- Pedido do autor: repensar o início e agrupar melhor os gráficos, primeiro em protótipos para conversar. Fiz três
  protótipos em HTML com números reais (A: início em blocos com cartões; B: início em lista; C: página de assunto
  com resumo, gráfico conjunto e gráficos lado a lado). O autor escolheu **B para o início e C para os assuntos**.
  Versão 0.16.0.
- **Início (B)**: "O Brasil em uma tela", uma linha por assunto em 4 blocos (No seu bolso; Vida e serviços básicos;
  O país e o governo; Em Brasília), configurados em `config/inicio.ts`. Renda e desigualdade têm duas linhas (renda
  e Gini); comida e água/esgoto também. As 11 frases do topo e os 11 cartões (que repetiam a mesma coisa) saíram:
  as frases ficam num "Prefere ler em frases?" no fim.
- **Variação em um ano**: etiqueta "▲ 0,3 ponto desde 2023" no início e no resumo de cada assunto, comparando com o
  mesmo período um ano antes (mesmo mês, mesmo trimestre, ano anterior ou edição anterior no IDEB).
- **Assuntos (C)**: resumo no topo (um cartão por indicador; clicar desce até ele), menu dos grupos preso no alto,
  grupos `juntos` (um gráfico só: IDEB, trabalho, água e esgoto, fatia dos 10% e 40%, IDHM e componentes,
  déficits) e `lado-a-lado` (creche e 15–17, comida, juros e dólar, dívida e juros, PIB por pessoa). O aviso dos
  presidentes aparece uma vez, no fim.
- Linha tracejada onde não houve pesquisa (2020 e 2021 na PNAD), em vez de ligar 2019 a 2022.

### Decisões
- **Cor em todo número que tem um lado pior**, inclusive inflação (IPCA 12 meses e do mês, inflação esperada),
  Selic e dólar, que passaram de `neutro` para `menor-melhor`. Eu tinha proposto deixá-los cinza para não tomar
  partido; o autor discordou: são números, e dólar, juros e inflação subindo é pior. O efeito de longo prazo de uma
  decisão vale para qualquer indicador, não só para esses. Continuam `neutro` só população e PIB por pessoa em reais
  (sem descontar a inflação). O texto "Como este site organiza" avisa que a cor diz só se o número melhorou em um ano.
- Gráfico conjunto só para dados na mesma unidade e escala parecida; o botão "Um por vez" volta aos gráficos
  separados, que têm a comparação com estados.
- Política continua com as abas Câmara/Senado/Vetos (são listas, não séries).

### Problemas em aberto / próximos passos
- No celular, o gráfico conjunto fica estreito por causa dos nomes no fim das linhas; dá para pôr os nomes embaixo
  em telas pequenas.
- Ideias do protótipo A que não entraram: "Saiu agora" (dados novos dos últimos dias) e as últimas decisões do
  Congresso no início.
- Print de celular: o `--window-size` do Chrome headless não desce abaixo de ~500px; para print de celular de
  verdade, usar emulação pelo protocolo de depuração (Emulation.setDeviceMetricsOverride).

## 2026-12-18 · Sessão 32: educação, renda e contas públicas

### O que foi feito
- Pedido do autor: itens 1, 2 e 3 do levantamento (educação, contas públicas, renda e desigualdade). Versão 0.15.0.
- **Educação** (assunto já existia, vazio):
  - Fonte nova `inep-ideb`: IDEB dos anos iniciais, anos finais e ensino médio, rede Total, Brasil, regiões e
    estados, 2005–2025 (11 edições). O link de cada edição é lido da aba de resultados (`.../ideb/resultados`, que
    carrega por script a aba com endereço em `data-url`). Planilhas `.xlsx` dentro de `.zip`.
  - SIDRA: analfabetismo 15+ (7113), jovens de 15 a 17 na escola e crianças de até 3 anos na creche (7138), com a
    meta do PNE (50%) como linha de referência. Sem 2020 e 2021 (pandemia).
- **Renda e desigualdade** (assunto e tema novos, `renda`): renda por pessoa a preços do último ano (7533), Gini
  (7435), parte da renda dos 10% mais ricos (7527, "maior que o P90") e dos 40% mais pobres (7530, "até o P40").
  O "leia junto" inflação → renda por pessoa, previsto desde a sessão 3, entrou.
- **Contas públicas** (assunto já existia, vazio): no processador `bcb`, dívida bruta do governo geral (SGS 13762),
  resultado primário (5793), juros nominais (5760) e resultado nominal (5727) do setor público consolidado, em %
  do PIB acumulado em 12 meses, a série inteira (desde 2002/2006).
- Frequência nova `bienal` ("a cada 2 anos") para o IDEB; o gráfico abre em "Tudo" para séries anuais e bienais.
- Pergunta de Contas públicas trocada de "Para onde vai o dinheiro dos impostos?" para "As contas do governo
  fecham?": estes números não dizem para onde vai o dinheiro.

### Decisões
- **Nada por município, por enquanto** (decisão do autor): o site só tem Brasil, regiões, estados e países. Por
  município seria muito dado, e a coleta precisaria garantir cobertura completa (no mínimo capitais e cidades
  importantes) antes de aparecer.
- O certificado do `download.inep.gov.br` vem sem o intermediário (RNP ICPEdu GR46, da GlobalSign) e o Node recusa
  a conexão. Em vez de desligar a verificação, o intermediário público fica em
  `framework/certificados/` e é acrescentado às autoridades do Node com `tls.setDefaultCACertificates` quando o
  `HttpClient` é criado. Testado: sem ele, `UNABLE_TO_VERIFY_LEAF_SIGNATURE`; com ele, baixa. Funciona também com o
  proxy (é configuração do TLS, não da conexão). Não é contornar bloqueio: o INEP não bloqueia, só configurou mal.
- Leitor de `.xlsx` próprio e mínimo (`framework/xlsx.ts`, com `fflate` para o zip), em vez de uma biblioteca de
  planilhas inteira: só precisamos dos valores das células.
- Colunas do IDEB pelo código técnico (`VL_OBSERVADO_AAAA`) e, se faltar, pelo título "IDEB AAAA (N x P)". Na
  edição 2025, a aba de anos finais do Brasil não tem o código de 2023 (erro da planilha); o valor (5,0) existe e
  entra pelo título.
- IDEB arredondado a 1 casa (a planilha guarda 4.5999…; o INEP publica com 1 casa).
- Parte dos 40% mais pobres pela tabela de classes acumuladas (7530), não somando classes arredondadas da 7527.
- Polaridade: dívida, déficits e juros `menor-melhor`; Gini e parte dos 10% mais ricos `menor-melhor`; parte dos
  40% mais pobres `maior-melhor`. Convenção do BC mantida (positivo = déficit), sem inverter o sinal; o texto
  diz o que o sinal significa.

### Verificação antes de publicar
- **Memória** (com os limites do contêiner `ingest`: heap 192 MB, `--max-semi-space-size=2`, `MALLOC_ARENA_MAX=2`,
  teto 320 MB): pico de 148 MB no `inep-ideb`, 112 MB no `bcb` e no `ibge-sidra`, 168 MB com todas as fontes leves
  num processo só. O DATASUS (~190 MB) continua sendo o maior.
- **Proxy** (`saida-br` no dmag-infra: tinyproxy, só `*.gov.br`/`*.leg.br` na 443, por CONNECT): `www.gov.br`,
  `download.inep.gov.br`, `api.bcb.gov.br` e `olinda.bcb.gov.br` passam no filtro; nada a mudar no dmag-infra.
  O proxy só aceita a mesh, então foi simulado localmente com um proxy CONNECT com o mesmo filtro e a coleta rodou
  com `HTTPS_PROXY` + `NODE_USE_ENV_PROXY=1`: ok. Contraprova pelo mesmo proxy: sem o certificado intermediário,
  `UNABLE_TO_VERIFY_LEAF_SIGNATURE`; com ele, baixa. Pelo túnel, o TLS é de ponta a ponta, então a correção vale.
- **Sem acesso ao servidor nesta sessão**: o SSH da VPS e da amd1 (pela VPS) parava na troca de saudação
  ("timed out during banner exchange"), embora o site respondesse. Conferir a primeira coleta pelo log quando o
  SSH voltar.

### Próximos passos
- Ver a primeira coleta do `inep-ideb` no servidor pelo log (`dmag logs situacao-brasil`), e por que o SSH da VPS
  parou de responder em 18/12/2026.
- SICONFI (contas de cada estado), se o autor quiser ir além do setor público inteiro.
- IDEB por rede (pública e particular) já vem na mesma planilha, se fizer sentido mostrar.

## 2026-12-17 · Sessão 31: resumos novos e presidentes nos gráficos

### O que foi feito
- Rodada da skill `resumos-propostas`: coleta Câmara (parcial, 59 votações com 404 no detalhe) e Senado, 400 textos
  novos (17 PDFs só de imagem, 3 em `.doc`), **393 resumos novos** (1338 no arquivo), US$ 0,69 equivalentes.
  O Haiku recusou o PL-1707-2024 (Senado): fica sem resumo. Publicado em `16ab95c`.
- Pedido do autor: ver nos gráficos quem era o presidente em cada período. Na página do dado, o gráfico ganha
  faixas alternadas por governo, linha tracejada em cada troca e o nome curto no alto, com o botão "Mostrar
  presidentes" (ligado por padrão) e um aviso abaixo do gráfico. Versão 0.14.0.
  - Dados: `apps/web/src/content/presidentes.ts` (Sarney em diante; os números do site começam em 1990).
  - Regra: `controllers/presidentes.ts` (`governosNoPeriodo`, recorta os governos ao trecho do gráfico).
  - Desenho: `LineChart` aceita `periods`; reserva uma fileira no alto para os nomes.

### Decisões
- Lista fixa no front, não uma fonte coletada: são poucos dados, mudam a cada 4 anos e não há API oficial com as
  datas. Conferidas na página de cada ex-presidente da Biblioteca da Presidência, que é o link mostrado no site.
- Troca na data em que o vice passou a governar (Itamar 02/10/1992, Temer 12/05/2016), não na efetivação; a
  efetivação vai no texto da faixa. Fim do mandato = posse do seguinte (o Planalto escreve 31/12 no de Temer).
- Sem partido e sem cor por presidente: faixas neutras alternadas, para não virar placar de time.
- O aviso diz que o presidente não decide tudo sozinho e que muitos números mudam anos depois. Sem ele o gráfico
  convidaria a atribuir cada subida ou queda a quem estava lá.
- Só na página do dado: nos cartões pequenos (150 px) as faixas poluiriam.
- Nada de leitura do presidente no tooltip: o ponto de uma série anual fica em 1º de janeiro, e em 1990, 1992 e
  2016 o ano teve dois presidentes. As faixas mostram a troca no lugar certo.

### Próximos passos
- Quando o mandato que começa em 2027 tiver posse (5 de janeiro, pela EC 111/2021), fechar o `fim` do atual e
  acrescentar o novo.

: PIB, PIB por pessoa e população

### O que foi feito
- Pedido do autor: PIB e PIB per capita, mostrando que o PIB cresce junto com a população e só é ganho para cada
  pessoa quando cresce acima dela.
- Assunto novo "Crescimento da economia" ("A economia está crescendo?"), com tema novo `atividade-economica` (o
  `economia` continua sendo o custo de vida). Cinco séries do SIDRA, sem código novo:
  - `pib-crescimento` (destaque): tabela 5932, var. 6562, PIB a preços de mercado, acumulado em 4 trimestres.
    Próxima divulgação pelo calendário do IBGE (produto 9300).
  - `pib-per-capita-crescimento`, `pib-per-capita` (R$ correntes) e `populacao`: tabela 6784 (variáveis 9814,
    9812 e 93), anual desde 1996.
- "Leia junto": PIB → PIB por pessoa; PIB por pessoa → população.
- Versão 0.13.0.

### Decisões
- Destaque é o PIB trimestral (chega até o 3º tri/2026); o per capita só sai por ano (último: 2024). Como os dois
  aparecem lado a lado no cartão, a legenda do per capita diz "no último ano já calculado, que sai com atraso",
  para ninguém ler os 3,0% de 2024 contra os 2,0% de 2026 como se fossem do mesmo período.
- PIB por pessoa em reais fica com polaridade neutra e aviso de que os valores não descontam a inflação; o
  número que diz se melhorou é o crescimento real por pessoa.

- Saiu o "PIB no ano" (6784, var. 9810): o autor achou que confundia com o PIB de 12 meses, que no 4º trimestre
  dá o mesmo número. Se voltar, que seja no mesmo gráfico do trimestral, em linha tracejada ("fechamento do ano").

### Próximos passos
- PIB por pessoa trimestral (dividir o índice de volume pela população) só se houver série oficial; não calcular
  por conta própria.

## 2026-12-02 · Sessão 29: descrições novas valem no deploy

### O que foi feito
- Com o site já na 0.12, a página inicial ainda mostrava o IDH repetido e com ano: o front era novo, mas os
  descriptors no banco eram os antigos. O catálogo de cada fonte só era regravado quando a coleta dela rodava, e a
  da ONU fica depois do DATASUS (até 40 min) na fila.
- A CLI da coleta grava o catálogo de todas as fontes logo no começo, antes de coletar. Versão 0.12.1 (patch, sem
  changelog: não muda o que se lê, só faz a mudança anterior aparecer na hora).

## 2026-12-02 · Sessão 28: cartões que se explicam e carregamento da comparação

### O que foi feito
- Pedido do autor: nos cartões da página inicial, o número aparecia sem dizer o que era ("12,2 por mil nascidos" e
  embaixo "Brasil · 2025"; no IDH, um número sem dizer que era da ONU e outro maior do IDHM).
- `summary.label` (core): legenda do número no cartão, lida logo depois dele, sem ano. Escrita para todos os
  destaques e os seus "leia junto" (desemprego, subutilização, informalidade, fome, insegurança alimentar,
  inflação, IDH, mortalidade infantil, assassinatos, Câmara, Senado). Os números menores do cartão viram
  "12,7% de quem trabalha ou quer trabalhar..." em vez de "Título: 12,7%". Sem `label`, o cartão mostra o título.
- Comparação no gráfico: ao clicar em "+ comparar", a ficha e o ranking diziam "no gráfico" na hora, e o gráfico
  ficava esmaecido até a linha chegar. Agora, até a linha chegar, a ficha fica tracejada com "carregando…", o
  ranking mostra "… carregando" e há um aviso "Carregando Peru…" acima do gráfico, que não esmaece mais.
  `useComparedSeries` devolve `loaded` (quem já tem linha). Testado com atraso artificial de 2 s na busca.
- Versão 0.12.0.

## 2026-12-02 · Sessão 27: página inicial sem ano e sem IDH repetido

### O que foi feito
- O autor viu, em "O Brasil hoje", a frase do IDH da ONU (2025) seguida da do IDHM (2024): a mesma coisa duas
  vezes, com anos diferentes. Causa: os dois eram `featured` e a ONU tinha o IDHM como "leia junto".
- `summary.brief` (core): versão da frase para a página inicial, sem `{period}`. Escrita para IDH da ONU,
  assassinatos, mortalidade infantil e dengue. O assunto e a página do dado continuam com o ano.
- IDH: um destaque só (ONU, o mais recente). Saiu o "leia junto" ONU → IDHM; ficou o IDHM → ONU, que avisa que
  as contas são diferentes. A ligação entre os dois continua na página do assunto e nos cuidados.
- Versão 0.11.0.

### Decisões
- Página inicial é o retrato de hoje: nenhuma frase ali diz o ano. "Leia junto" é para número que sozinho conta
  meia verdade, não para duas medidas da mesma coisa.

## 2026-12-01 · Sessão 26: changelog só com minor

### O que foi feito
- Pedido do autor: só mudanças que alteram o que a pessoa lê entram no changelog (minor). Patch (visual,
  configuração, coleta, build) sobe só o número da versão.
- A versão do rodapé passa a vir do `package.json` (`__APP_VERSION__`), e a data é a do build no servidor
  (`__BUILD_DATE__`), ou seja, a da publicação, inclusive de patch.
- `scripts/changelog.ts` reescrito: commit que muda código precisa subir a versão; minor nova precisa de entrada
  x.y.0 no changelog; o changelog só aceita x.y.0.
- Saíram do changelog as duas entradas de patch (0.7.1, site mais estável; 0.10.1, coleta da ONU). Esta mudança é a
  0.10.2.

### Decisões
- A versão continua subindo em todo commit de código: o número no rodapé mostra que o site está mudando, mesmo
  quando a mudança não vira novidade.

## 2026-12-01 · Sessão 25: versão, changelog público e regra de versionar

### O que foi feito
- Changelog público em `apps/web/src/content/changelog.ts`, com a página `#/novidades` e o rodapé ("Site em
  construção, atualizado com frequência. Versão X, publicada em DD/MM/AAAA. Ver novidades").
- Marcos retroativos tirados dos commits e do diário: 0.1.0 (27/10) até 0.9.0 (IDH, 01/12), marcados como
  `retroactive`, com aviso no fim da página. Esta sessão é a 0.10.0.
- Regra obrigatória (pedido do autor): `scripts/changelog.ts` + `.githooks/pre-commit`. Commit que muda código
  sem versão nova no topo do changelog (e no `package.json`) é barrado. A conferência de formato também roda no
  `typecheck`, inclusive no build do servidor (o Dockerfile copia `scripts/`).

### Decisões
- O changelog fica em TypeScript dentro do front: é tipado, vai no build e não precisa de API.
- Ficam fora da regra só a documentação e os resumos das propostas (são dados, não mudança no site).
- Versões 0.y.z: y para novidade visível, z para correção ou melhoria por dentro.

### Problemas em aberto
- No servidor, a primeira coleta (01/12, 23:50 UTC) trouxe o `ipeadata` (2.052 registros), mas o `pnud-hdr` deu
  `FATAL: fetch failed`: erro de conexão, não de formato. Na máquina do autor o download funciona. Suspeitas: o
  proxy de saída da coleta (`INGEST_HTTPS_PROXY`) não deixa passar `hdr.undp.org`, ou o site da ONU recusa o
  IP do servidor. **Resolvido (0.10.1):** testado de dentro do container `ingest` no amd1, pelo proxy a conexão
  com `hdr.undp.org` expira; direto do servidor, responde 200. O compose ganhou `NO_PROXY` (padrão
  `hdr.undp.org`, trocável por `INGEST_NO_PROXY`). O IBGE continua pelo proxy.

## 2026-12-01 · Sessão 24: IDH da ONU e IDHM do Atlas Brasil, com ranking

### O que foi feito
- Fonte nova **`pnud-hdr`** (ONU/PNUD): CSV "Composite indices complete time series" do Relatório de
  Desenvolvimento Humano, com todos os países de 1990 a 2025. O nome do arquivo muda a cada edição: o link é lido
  da página de downloads, com o endereço conhecido como reserva. Dataset `idh-onu` (6.761 registros). Nomes dos
  países em português pela API de países do IBGE, com alguns nomes encurtados à mão (`pnud-hdr/paises.ts`).
  A posição publicada pela ONU vai em `dimensions.posicao` (só no ano mais recente).
- Fonte nova **`ipeadata`** (Ipea, OData v4, sem chave), configurável como o SIDRA (`ipeadata/series.ts`):
  `idhm`, `idhm-longevidade`, `idhm-educacao`, `idhm-renda`. Brasil e estados em 1991, 2000, 2010 e 2012 a 2024;
  regiões de 2012 a 2024 (513 registros por série). O Ipeadata chama o Brasil de "0"; aqui vira "1".
- Core: nível territorial **`grupo`** (Mundo, América Latina e Caribe, faixas de IDH...). Países fora o Brasil
  usam o código ISO alfa-3; o Brasil continua "1". Tema novo `desenvolvimento-humano` e assunto
  "Desenvolvimento humano" com dois grupos: "O Brasil no mundo (ONU)" e "Dentro do Brasil (Atlas Brasil)".
- Front:
  - **Ranking** (`controllers/ranking.ts`, `components/series/Ranking.tsx`), ligado por
    `view.options.ranking = { level, title, intro }`. É um acordeão que só busca os dados quando é aberto. Mostra o
    Brasil com 5 linhas acima e 5 abaixo, e botões "Mais 10 acima/abaixo". Cada linha tem "+ comparar", que põe o
    território no gráfico. Quando o Brasil não é do nível ranqueado (estados), entra como linha "média do país", sem posição.
  - A lista "Comparar com" é montada com os dados quando o nível é `pais` ou `grupo` (o que a fonte tem no ano
    mais recente). A consulta é a mesma do ranking, então o cache serve aos dois.
  - Período **"Tudo"** no gráfico. Só aparece quando mostra mais que 10 anos. Série anual abre nele.

### Decisões
- **Os dois índices ficam separados, sem linha em comum** (pedido do autor). Usam contas diferentes: em 2024 a ONU
  deu 0,796 ao Brasil e o IDHM deu 0,805. A ONU compara o Brasil com países; o IDHM compara Brasil, regiões e
  estados. Um aponta para o outro no "leia junto", e os cuidados de cada um explicam a diferença.
- Faixas da frase (alto, muito alto) e linhas de 0,700 e 0,800 no gráfico: classificação oficial de cada órgão.
  O Brasil é "alto" na ONU (0,798) e "muito alto" no IDHM (0,805). Isso é real e está escrito nos cuidados.
- A posição usada é a oficial da ONU, e não a calculada aqui, porque a ONU ordena pelo valor sem arredondar. Empate
  aparece com a mesma posição (Brasil, Azerbaijão e Colômbia em 83º).
- IDHM por município (só nos Censos de 1991, 2000 e 2010, série `ADH_IDHM`) ficou para depois.

### Problemas em aberto
- Em produção, conferir se `hdr.undp.org` e `www.ipeadata.gov.br` respondem do servidor, com e sem o proxy.

### Próximos passos
- IDHM por município (anos de Censo), talvez com o mapa.
- Recortes do IDHM por cor, sexo e rural/urbano (só Censo, séries `ADH_IDHM_*`).

## 2026-11-17 · Sessão 23: resumos novos, apensados agrupados e front em camadas

### O que foi feito
- Resumos: 121 textos novos (10 PDFs sem texto), 120 resumos com Haiku (US$ 0,17 equivalente), commit `bad489d`.
- Pergunta do autor: "tudo tem Requerimento de Urgência (Art. 155)". Não era erro do front: nos últimos 30 dias,
  57 das 82 propostas na lista tinham votação de urgência. Grande parte é um caso só: a urgência do PL 479/2015
  valeu para 63 projetos apensados, e a Câmara registra uma votação em cada um ("Alteração do Regime de Tramitação
  desta proposição em virtude da alteração do regime do PL 479/2015...").
- Coleta da Câmara (0.5.0): o texto da votação diz qual é a proposta principal; ela vai em `attributes.principalRef`
  (só quando é diferente da própria proposta).
- Front (`SubjectFeed`): caixa "Agrupar apensados", ligada por padrão. Ligada, os apensados entram na principal
  ("Anda junto com N projetos apensados", com a lista). Desligada, fica solto como antes. Só aparece quando há algo
  para agrupar. Nos dados locais: 82 → 60 propostas; 110 de 112 votações sem proposta ligada (404 no detalhe) entram
  na principal, contadas pelo id do projeto (começo do id da votação).

### Decisões
- Só agrupa quando a principal também está na lista; senão o apensado fica solto (ex.: PL 479/2025).
- A escolha do leitor fica só na tela (não é guardada), padrão ligado (pedido do autor).

- **Front reorganizado em camadas** (pedido do autor: telas com o mínimo de regra, componentes reaproveitáveis):
  `controllers/` (regra pura, sem React), `hooks/` (busca + controllers), `components/` por domínio
  (`propostas/`, `series/`, `assuntos/`, `dados/`, `fontes/`) e genéricos em `ui.tsx`. `FeedView` caiu de ~400
  para 15 linhas, `TimeSeriesView` de 262 para 8, as páginas ficaram entre 44 e 93. `lib/summarize.ts` foi para
  `controllers/`. Removidos `DatasetCard` e `SourceLine`, que nada usava.
- Conferência da refatoração: fotos do texto e da estrutura (tag + classes) de 16 telas e 4 interações (caixa dos
  apensados, período + comparação no gráfico, busca na tabela, aba do assunto) no Chrome headless, antes e depois:
  idênticas (só muda o "há N min" das fontes). Console sem erros. Script em scratch, não versionado.

- Piscada ao desmarcar "Agrupar apensados" pela primeira vez: a lista pedia os resumos só das propostas visíveis;
  desmarcar mudava a lista, disparava busca nova e os cartões ficavam sem resumo até ela voltar (da segunda vez em
  diante vinha do cache). Agora os resumos e vetos são pedidos para a lista solta inteira, que não muda com a caixa.
  Conferido no Chrome headless: o código antigo fazia 1 busca no primeiro clique; o novo, nenhuma.

### Decisões
- Refatoração sem mudar nada visível: a régua foi a tela igual, não o código "mais bonito".
- Hooks separados dos controllers: o controller não sabe de onde vêm os dados, então dá para testar sem API.

### Próximos passos
- Testes de unidade para `controllers/` (hoje não há nenhum teste no front; a separação deixou isso fácil).
- Explicar "urgência" em linguagem simples no lugar de "Art. 155 do RICD" (ideia levantada, não feita).
- (Depois do deploy) Conferido no Chrome headless por script: a caixa alterna nos dois sentidos. Corrigida a
  contagem, que contava duas vezes o apensado com uma votação detalhada e outra não (dava 4 no PL 2.561/2024 em vez
  de 3). A caixa agora diz quanto juntou ("72 projetos em 3 propostas"), porque nas 8 primeiras propostas a
  diferença quase não aparece.

## 2026-11-16 · Sessão 22: servidor ainda caía, tudo mais leve (mesmo que mais lento)

### O que foi feito
- Mesmo com a leitura em fluxo, o servidor (1 GB, sem swap) voltou a cair. Medido localmente: a soma não fechava.
  API ~150 MB + coleta até 512 MB (o Node cresce até perto do teto antes de limpar) + build no próprio servidor a
  cada push (typecheck ~410 MB). O pior arquivo (DENGBR24, 288 MB, 6,5 milhões de registros) chegava a 353 MB.
- `node --import tsx` no lugar do binário `tsx` (API e coleta): o binário abria um segundo processo Node só para
  repassar. A API no container caiu de ~150 para ~54 MB.
- Coleta: teto 320 MB, heap 192 MB, `--max-semi-space-size=2`, `MALLOC_ARENA_MAX=2`, ¼ de CPU, `nice -n 19` e
  `ionice -c 3`. Pausa de 100 ms a cada 1 MB descomprimido (antes 50 ms a cada 8 MB). Pico medido no DENGBR24:
  244 MB (antes 353), mesmas contagens.
- API: teto 256 MB, heap 160 MB, mesmas opções de memória.
- Build (`check` no Dockerfile): mesmas opções; o typecheck caiu de ~410 para ~270 MB.

### Decisões
- **Leve antes de rápido** (pedido do autor): a coleta do DATASUS fica bem mais lenta, e tudo bem. O histórico
  vai entrar em mais coletas.

### Próximos passos
- Se ainda cair: ter swap no servidor (1–2 GB) e/ou construir as imagens fora dele, deixando o servidor só baixar.
- Acompanhar a primeira coleta depois do deploy.

---

## 2026-11-15 · Sessão 21: coleta do DATASUS derrubava o servidor (falta de RAM)

### O que foi feito
- O servidor (1 GB de RAM) caiu três vezes depois da fonte `datasus` (alerta de RAM no Komodo, depois fora do ar).
  Causa: cada `.dbc` era baixado inteiro para a memória e descomprimido inteiro. Medido localmente: DENGBR26
  (24 MB comprimido, 160 MB descomprimido) usava 744 MB; DENGBR25 (66 MB) e DENGBR24 (bem maior) passariam de GB.
- Agora o arquivo é baixado direto para o disco (`ftp.baixar(caminho, destino)`), o sha256 é calculado em fluxo
  (`RawStore.saveFile`, que move para os brutos ou apaga) e o DBF é lido em fluxo, um registro por vez
  (`lerDbc(arquivo, porRegistro)` + `Agregador`). Pico medido: 188 MB no DENGBR26, 126 MB no DOSP2025, com
  as mesmas contagens que já estavam no banco. A memória não cresce com o tamanho do arquivo.
- A leitura pausa 50 ms a cada 8 MB descomprimidos, para não tomar a CPU toda.
- `docker-compose.yml`: o serviço `ingest` ganhou `mem_limit: 512m` (sem swap) e `cpus: 0.5`. Se a coleta
  passar do limite, só ela é morta e o laço recomeça; a máquina e a API ficam de pé.

### Decisões
- Registros marcados como apagados no DBF (`*`) passam a ser pulados (antes contavam). Nos arquivos testados não
  havia nenhum.

### Próximos passos
- Depois do deploy, acompanhar a primeira coleta do `datasus` no servidor (RAM no Komodo e log de cada arquivo).

---

## 2026-11-10 · Sessão 20: fonte DATASUS (homicídios, mortalidade infantil, dengue)

### O que foi feito
- Fonte `datasus` (`apps/ingest/src/sources/datasus/`): FTP público, arquivos `.dbc` (DBF comprimido) lidos com
  `node-pkware`, viram contagens sem dado pessoal na tabela `datasus_contagens` (município × ano × grupo de causa ×
  faixa de idade × sexo; dengue também por mês). `datasus_arquivos` guarda data+tamanho de cada arquivo: só o que
  mudou é baixado de novo. Quando sai o final de um ano, o preliminar do mesmo ano é retirado.
- Indicadores: `homicidios` (Segurança, destaque), `mortalidade-infantil` (Saúde, destaque) e `dengue` (Saúde,
  mensal), por Brasil, região e estado, com população do IBGE (6579 + Censo 4709; 2023 interpolado).
- `RunContext.storage` (fonte com tabela própria); `RawStore.save(..., { keep: false })` e `discard()`;
  `/api/raw/:hash` responde 410 com o endereço quando o conteúdo não foi guardado.
- Introduções dos assuntos Saúde e Segurança. `.env` no `.gitignore` (chave do dados.gov.br, só local).
- SINESP testado com a chave: o catálogo existe, mas os arquivos apontam para `dados.mj.gov.br`, que saiu do DNS.

### Decisões
- **Contagens, não registros**: com o mês, mortes dariam ~500 mil linhas por ano; por município × ano ficam ~150 mil.
  A dengue fica com o mês porque é sazonal. Microdados não ficam guardados (datas de nascimento e morte, raça...).
- **Arquivo final descartado, preliminar mais recente guardado**: o final continua na origem para conferir pelo
  sha256; o preliminar é substituído lá todo mês.
- **Carga aos poucos no servidor**: `--opt minutos=40` por coleta, anos mais recentes primeiro. O FTP entrega
  ~11 MB/min e o histórico (2015+, ~3,6 GB) leva umas 8 coletas (~2 dias). Localmente só foram carregados
  2024–2026, o bastante para testar.
- Conferência: Brasil 2025 (preliminar) 17,6 homicídios por 100 mil e 12,2 mortes de bebês por mil nascidos.

### Problemas em aberto
- FTP não passa pelo `HTTPS_PROXY`. Se o DATASUS recusar o servidor (fora do Brasil), a coleta `datasus` falha e
  isso aparece em Fontes; aí será preciso outro caminho.
- Gráfico anual com só 2 anos mostra o eixo em meses; some quando o histórico entrar.

---

## 2026-11-10 · Sessão 19: levantamento de saúde e segurança (só testes, sem código)

### O que foi feito
- Testados de verdade: FTP do DATASUS (SIM, SINASC, SINAN), API de dados abertos do Ministério da Saúde, portal
  OpenDataSUS, SINESP (MJ e dados.gov.br) e Atlas da Violência. Tabela em `docs/FONTES-CANDIDATAS.md`
  ("Saúde e segurança: testado em 2026-11-10").
- Prova de leitura do `.dbc` em Node com `node-pkware` (na pasta temporária, fora do repositório): Acre 2024 ok.

### Decisões
- **DATASUS pelo FTP, e não pela API nova do Ministério**: a API só entrega registro por registro, sem totais
  (5.000 casos de dengue levaram 31 s). O FTP é aberto, sem chave, com o arquivo inteiro por estado e ano.
- **Segurança começa por homicídios do SIM** (fonte original do Atlas da Violência). Crimes do SINESP dependem da
  chave do dados.gov.br e, mesmo com ela, os arquivos podem estar no `dados.mj.gov.br`, que não responde.

### Próximos passos
- Processador `datasus`: homicídios por 100 mil, mortalidade infantil por 1.000 nascidos e dengue por 100 mil,
  por estado, região e Brasil, com população da tabela 6579. Baixar só arquivo com `Last-Modified` novo.

---

## 2026-11-06 · Sessão 18: resumos novos e seletor Câmara / Senado / Vetos

### O que foi feito
- Resumos: 18 propostas novas (custo equivalente US$ 0,04). O `--refazer` do `npm run resumos` era lido mas não
  usado; agora, junto com `--refs`, refaz mesmo quem já tem resumo (`textos.comConteudo()` no storage).
  Refeitos PDC-1290-2013 (título soava como andamento) e PRS-50-2026.
- Página "Política": botões Câmara · Senado · Vetos logo abaixo do texto de abertura, mostrando um indicador por
  vez. Antes os vetos ficavam no fim de uma página muito longa e quase ninguém chegava lá.
  Campo novo `Topic.tabs` (dataset → nome curto); a escolha vai para o endereço (`#/assunto/politica/congresso-vetos`)
  com `history.replaceState`, para não voltar ao topo. O "← Política" da página do dado volta para a aba certa.

### Decisões
- **Um por vez, e não links para pular**: o roteamento é por hash, então âncoras quebrariam a rota; e mostrar um
  só deixa a página curta. Os outros assuntos continuam com a lista inteira (só usam abas se tiverem `tabs`).

- Assuntos com grupos (`Topic.groups`): indicadores que se leem juntos ficam em sequência, sob um subtítulo.
  Custo de vida: Inflação (12 meses, do mês, esperada) e Juros e dólar. O básico: Comida e Água e esgoto.
  Trabalho: um grupo só, então sem subtítulo. Dataset fora dos grupos cai em "Outros dados" (fonte nova não some).

### Decisões
- **Grupos escritos à mão no `topics.ts`, e não pelo `readWith`**: o `readWith` diz "leia junto", mas não dá ordem
  nem nome ao conjunto; antes o IPCA do mês ficava depois do dólar.

### Próximos passos
- Ver se vale um número em cada botão (ex.: "Vetos (12)").

---

## 2026-11-05 · Sessão 17: dados por estado e região, gráfico com período e comparação

### O que foi feito
- **Avaliação**: dos dados coletados, a PNAD anual (fome, insegurança alimentar, água, esgoto) já vinha por estado,
  mas o site só mostrava o Brasil. Desemprego, subutilização e informalidade existem por estado só em tabela
  trimestral. IPCA não tem os 27 estados (só 16 áreas metropolitanas), e Selic, dólar e votações são nacionais.
- Coleta: a PNAD anual passou a trazer também as 5 regiões (N2). Três datasets novos, trimestrais, com Brasil,
  regiões e estados desde 2012: `desocupacao-trimestral` e `subutilizacao-trimestral` (SIDRA 4099) e
  `informalidade-trimestral` (8529). Ficam no tema `referencia` (não aparecem nos assuntos) e servem à comparação.
- Catálogo: campo novo `DatasetDescriptor.territories` (`levels`, `datasetId` opcional, `note`), que diz quais
  recortes o gráfico pode comparar e, se for o caso, de qual dataset eles vêm.
- Página do dado: botões de período (6 meses, 1 ano, 5 anos, 10 anos) e "Comparar com um estado ou região" (até 3).
  `LineChart` agora desenha várias linhas, com o nome no fim de cada uma e uma leitura do mouse com todas as linhas.
  Os cartões continuam simples, só com o Brasil.

### Decisões
- **Linhas no mesmo gráfico, e não um gráfico por estado**: comparar é o objetivo, e na mesma escala a diferença
  aparece na hora. Empilhar áreas não serve para taxas (a soma de percentuais de estados não significa nada).
- **Máximo de 3 territórios + Brasil**: as cores (amarelo do Brasil, azul, rosa, ciano) foram testadas para
  daltonismo em todos os pares contra o fundo do cartão; com mais linhas nenhuma combinação passa. A cor fica com o
  território enquanto ele estiver na comparação.
- Ao comparar um indicador mensal que só é trimestral por estado, **todas as linhas usam a série trimestral,
  inclusive a do Brasil** (mesma conta), com um aviso. O número grande do topo continua o mensal.
- Botões de período só aparecem quando mostram algo diferente (dado anual não tem "6 meses" nem "1 ano").
- O ponto no gráfico passou a ficar no **início** do período: antes o ano 2016 aparecia na marca "2017" do eixo.
  As marcas do eixo y agora usam as casas do passo (antes 5,25 aparecia como 5,3).

### Problemas em aberto
- Anos sem dado (2020 e 2021 na PNAD anual) são ligados por uma reta; o aviso está nos cuidados.
- Em estados pequenos a margem de erro da PNAD é grande; ainda não mostramos o coeficiente de variação.

### Próximos passos
1. Saúde e segurança: fonte DATASUS (SIM/SINASC por FTP, `.dbc`) para homicídios e mortalidade infantil por estado,
   com população da tabela 6579. Depois, a API de dados abertos do Ministério da Saúde (vacinação, dengue).
   SINESP: a página do Ministério da Justiça responde "Unauthorized"; só pelo dados.gov.br, com chave (decisão do autor).
2. Lembrar o estado escolhido entre páginas; mapa ou ranking dos estados.

---

## 2026-11-04 · Sessão 16: rodapé com link para o Pense Brasil

### O que foi feito
- Rodapé discreto no fim de todas as páginas: "Um projeto Pense Brasil", com link para https://pensebrasil.com.br
  (portal novo que reúne o monitor e o Apoio Patriota). Classe `.footer` no `styles.css`, em `--text-muted`.

### Decisões
- Só o nome e o link, sem slogan: o monitor continua neutro (sem clubismo político).

## 2026-11-03 · Sessão 15: visual igual ao do PenseBrasil

### O que foi feito
- O site passou a usar o mesmo sistema visual do PenseBrasil (DESIGN.md do outro projeto): fundo verde-escuro em
  camadas (`page` → `surface` → `surface-raised` → `hero`), amarelo (`flag`) para ação e destaque, verde-claro
  (`brand`) para confiança e sucesso, coral (`danger`) para erro. Títulos em Archivo, texto em IBM Plex Sans
  (Google Fonts, no `index.html`). Cantos grandes, sem sombra, foco com anel amarelo.
- Os tokens do sistema ficam no topo de `apps/web/src/styles.css`. Os nomes antigos (`--surface-1`, `--accent`,
  `--good`...) viraram apelidos para esses tokens, então nenhum componente precisou mudar de cor no TSX.
- Página inicial: o bloco de abertura virou o "hero" do sistema (caixa alta, "poucas frases" em amarelo, sobretítulo
  com fios). Menu em pílulas, a página ativa em amarelo. Logo e favicon: círculo verde com losango amarelo
  (`apps/web/public/favicon.svg`).

### Decisões
- **Só tema escuro**, como no sistema de origem. O tema claro foi removido.
- Cores de Câmara, Senado e Presidência continuam distintas (verde, azul, laranja), levemente ajustadas para o fundo
  verde. São categorias de dados, não papéis do sistema.
- Fica só o visual. Nenhuma frase ou selo do outro site veio junto, para manter o site sem lado político.
- **Endereço novo:** o endereço principal passa a ser `monitor.pensebrasil.com.br` (antes `brasil.poncio.dev`).

- Cards da listagem: a descrição do resumo ocupa a largura toda do card (antes ficava em 70 caracteres por linha e
  parecia mais estreita que o resto; nada era cortado). Na página da proposta o limite continua, para leitura.
  O card mostra "Última movimentação: dd/mm/aaaa", a data do evento mais recente daquela proposta na lista.
- Skill local `.claude/skills/resumos-propostas`: o passo a passo para gerar os resumos das propostas novas
  (coleta → textos → resumos → conferir → commit do JSON).

### Próximos passos
- Conferir contraste do texto fraco (`faint`) em letra pequena sobre os cartões: dá cerca de 4,4:1, no limite.

---

## 2026-11-01 · Sessão 14: resumos das propostas em linguagem simples (IA)

### O que foi feito
- **Volume medido** antes de decidir: cerca de 150 propostas novas por mês (Senado ~100, Câmara, vetos ~5); 821
  pares proposta/Casa no banco hoje. O texto existe nas duas APIs como PDF público: Câmara `urlInteiroTeor`,
  Senado `documento.url` (em `/processo/{id}`).
- `npm run textos`: baixa o PDF, arquiva no `RawStore` (agora aceita binário; `HttpClient.getBytes`), extrai com
  `pdftotext` e guarda só os artigos em `propostas_textos`. PDF só de imagem fica marcado como problema.
- `npm run resumos`: chama `claude -p --model haiku` (assinatura do autor), sem ferramentas e numa pasta vazia, com
  saída em JSON (`--json-schema`). Grava em `propostas_resumos` pela impressão digital do texto e exporta tudo para
  `apps/ingest/dados/resumos-propostas.json`.
- No ar: o servidor não tem o Claude nem os textos. O JSON vai no git, a coleta importa a cada rodada, a API
  entrega em `GET /api/resumos?refs=` e o site troca a ementa pelo título simples nos cards e na página da proposta,
  com a descrição e o aviso "Resumo feito por inteligência artificial… confira o texto oficial" (link do PDF).
- Piloto: 22 resumos de 21 propostas (PL, PLP, PEC, PDL, PRS, MPV), cerca de 1 min e meio, equivalente a US$ 0,05 na API.
- **Cards mais simples**, agora que existe a página de detalhes: ficam o resumo, "Agora" e "Próximo passo", o veto
  e um "Ver detalhes". Saíram do card a última votação, a lista de votações e o link da tramitação. Na página, a
  última votação e os links dos sites oficiais entraram no "Em que pé está".

### Decisões
- **Sem a justificação nem a exposição de motivos** dos ministros: é o argumento de quem propôs e puxaria o resumo
  para um lado. Corte em `JUSTIFICAÇÃO`, `EM nº`/`EMI nº`/`EXM nº` e "Senhor Presidente da República,".
- **A IA não fala do andamento.** Na v1 ela deduzia ("ainda precisa passar pelo Senado") e errou na PEC 221, que já
  é emenda constitucional. O andamento continua vindo dos dados oficiais. v2 também limita a 60 palavras, tira o
  "entra em vigor na data da publicação" e o "o texto não deixa claro" por hábito.
- **Um texto por Casa**: no PLP 186/2026 a versão do Senado tem o perdão de dívidas do MEI e a da Câmara (original)
  não. Mesmo texto nas duas Casas gera um resumo só.
- Resumos fora de `records` (a coleta reescreve os registros) e fora da coleta regular (o Claude roda só aqui).
  Trocar para API/OpenRouter depois muda só a função `resumir`.

- **Rodada completa**: 821 textos (proposta e Casa), 691 com texto e 130 PDFs só de imagem (122 PDLs, quase
  todos de rádio e TV antigos, e 8 PLs). 689 resumos (textos iguais nas duas Casas viram um só), 0 erros,
  equivalente a US$ 1,12 na API. Média de 51 palavras por descrição, máximo de 74.

### Problemas em aberto
- 130 PDFs sem camada de texto: precisariam de OCR (ou usar só a ementa). Ficam com a ementa por enquanto.
- O texto da Câmara é o original (`urlInteiroTeor`); substitutivos aprovados ainda não entram.
- Propostas novas só ganham resumo quando alguém roda `textos` + `resumos` e faz commit do JSON.

### Próximos passos
- "O que mudou" entre as versões de cada Casa. Decidir o que fazer com os PDFs só de imagem.

---

## 2026-10-31 · Sessão 13: ligar vetos, Câmara e Senado pela mesma proposta

### O que foi feito
- **Chave comum da proposta** (`subject.ref`): a identificação que a proposta recebeu na Casa onde começou. O Senado
  publica isso em `identificacaoProcessoInicial`, inclusive no detalhe de cada veto, então **não foi preciso ler a
  ementa**. Ex.: VET 3/2026 → `PL-2162-2023`; VET 10/2026 (PLV de medida provisória) → `MPV-1313-2025`; VET 7/2026
  → `PL-1549-2003` (número da Câmara, embora no Senado fosse PL 5.983/2019).
- Coleta: Câmara grava a chave pelo próprio número; Senado pela identificação de origem; vetos buscam o detalhe de
  cada veto (cerca de 110 consultas a mais por coleta).
- API: `GET /api/propostas/:ref`. Storage: índice sobre `json_extract(payload, '$.subject.ref')` (sem migração).
- Site: página nova `#/proposta/:ref` com "Em que pé está" (situação mais recente entre as fontes + veto) e linha
  do tempo (Câmara, Senado, Presidente, Congresso; pedidos de procedimento recolhidos). Cards de proposta mostram o
  veto ("O Presidente vetou parte do projeto (VET 33/2026, em 18/06/2026). Esperando o Congresso…") e o link "Ver
  tudo sobre esta proposta"; cards de veto mostram "Projeto vetado: PL 1.049/2026".
- O selo "PL ?" agora funciona fora da página de Política: leva até lá e abre o diagrama na aba certa.
- Correção: um processo do Senado sem `situacaoAtual` derrubava a coleta inteira (aparece ao coletar mais de 30
  dias). Agora o campo é opcional.

### Decisões
- Chave = identificação na Casa de origem, não id interno de uma das Casas: é o único valor que as três fontes
  conhecem. PEC e PDL têm numeração separada por Casa, então levam o sufixo `-cd`/`-sf` para não juntar propostas
  diferentes de mesmo número.
- Os cards da Câmara e do Senado continuam separados nas listas; quem junta é a página da proposta.

### Problemas em aberto
- Projetos que começaram no Senado antes de 2019 têm outro número na Câmara: as duas partes não se juntam.
- PEC da Câmara no Senado: a página junta, mas a coleta da Câmara ainda não acompanha a situação no Senado.
- A página mostra só o que foi coletado (votações dos últimos 30 dias, vetos de 2 anos).

### Próximos passos
- Ipeadata (item 5 das fontes candidatas). Talvez coletar uma janela maior do Senado para a página da proposta ficar mais completa.

---

## 2026-10-31 · Sessão 12: calendário do IBGE e vetos

### O que foi feito
- **Próximo dado.** Fonte nova `ibge-calendario` (dataset `ibge-divulgacoes`, tema novo `referencia`): divulgações
  do IBGE de 30 dias atrás a 180 dias à frente. Campo novo `nextRelease` no descriptor liga o indicador ao produto
  do calendário. IPCA (12 meses e mês) → 9256; desemprego, subutilização e informalidade → 9171 (PNAD mensal).
  No site, "Próximo dado: 27/11/2026" aparece abaixo do valor.
- **Vetos.** Dataset novo `congresso-vetos` ("Vetos do Presidente") na fonte `senado`, pela API nova
  (`/processo?sigla=VET&ano=`), ano corrente e anterior (106 vetos). Cada veto tem dois momentos: quando o
  Presidente vetou (total ou parcial) e, se houve, a decisão do Congresso (mantido, derrubado, mantido em parte,
  prejudicado). "Agora / próximo passo": esperando o Congresso, ou prazo de 30 dias vencido (passa à frente das
  outras votações); próximo passo explica que derrubar exige 257 deputados e 41 senadores.
- **Sanção:** já entra pela situação das propostas. Quando a lei sai, a Câmara (1140) e o Senado (TNJR/TNJRVETO)
  mudam a situação para "Virou lei" ou "Virou lei, com partes vetadas".
- Site: rótulo do último registro conforme o tipo ("Vetado em", "Decisão final em", "Última votação em") e
  "Ver o registro" quando não é votação. Listas de propostas mostram 8 e um botão "Mostrar mais" (a página de
  Política ia passar de 40 mil pixels com os vetos).

### Decisões
- Pesquisas anuais (PNAD anual: fome, água, esgoto) ficam sem "próximo dado": o calendário publica "Divulgação
  anual" com temas diferentes no mesmo produto (17270), e ligar errado seria pior que não mostrar.
- Horário do calendário tratado como UTC (12:00 = 9h de Brasília, que é o horário em que o IBGE divulga).
- Vetos ficam no Senado (quem publica), mas quem decide é o Congresso: `decidedBy: 'congresso'`.

### Problemas em aberto
- O veto não aponta para a proposta original no feed da Câmara/Senado (o vínculo está só no texto da ementa).
- Selic sem "próximo dado": o calendário do Copom não tem API aberta conhecida.
- Pesquisas anuais sem data da próxima divulgação.

### Próximos passos
- Ipeadata como processador parametrizável (item 5 de `FONTES-CANDIDATAS.md`).
- Juros reais e juros do crédito para pessoas (sessão 11).

---

## 2026-10-31 · Sessão 11: Banco Central (juros, dólar e inflação esperada)

### O que foi feito
- Fonte nova `bcb` (`sources/bcb/index.ts`), tema economia, aparece em "Custo de vida" (intro atualizada):

  | id | origem | último valor |
  |---|---|---|
  | `selic` | SGS 432 (meta Selic, % ao ano) | 13,75% (31/10/2026) |
  | `dolar` | SGS 1 (PTAX venda) | 5,42 reais (30/10/2026) |
  | `inflacao-esperada` | Focus, IPCA 12 meses à frente (Olinda) | 4,53% (23/10/2026) |
- Últimos 10 anos, um ponto por mês: o último dia com dado. O id é por mês, então o ponto do mês corrente é
  atualizado a cada coleta. O rótulo é a data exata, para não parecer média do mês.
- Leia junto: Selic ↔ inflação de 12 meses e inflação esperada (juros só pesam acima da inflação); dólar ↔ inflação;
  inflação esperada ↔ inflação medida (aposta × o que aconteceu). A inflação esperada usa as mesmas faixas da meta.

### Decisões
- **Ponto mensal, não diário**: 10 anos de dados diários dariam 2.500 pontos por série sem ganho para quem lê.
- **Focus 12 meses à frente**, não "IPCA do ano": a série é contínua e não dá salto na virada do ano.
  Mediana, suavizada, todas as respostas (`baseCalculo = 0`).
- A série 432 vem com dias futuros (a meta vale até a próxima reunião do Copom); a coleta corta em hoje.
- Na Olinda (OData), o `$` dos parâmetros não pode ser codificado e espaço vai como `%20`: com `URLSearchParams`
  (que usa `+`) a API responde 400.

### Problemas em aberto
- Falta mostrar os **juros reais** (Selic menos inflação) como número próprio; hoje é só o "leia junto".
- Juros do crédito para pessoas (cartão, cheque especial) estão no SGS e seriam o número que pesa no bolso.

### Próximos passos
- Calendário do IBGE (item 4 de `FONTES-CANDIDATAS.md`).
- Vetos e sanção, para fechar o caminho das propostas.

---

## 2026-10-31 · Sessão 10: Senado e votações no celular

### O que foi feito
- **Celular:** cada proposta nas votações deixou de ser um card dentro do card. Até 600 px vira item de lista com
  divisória e a barra de cor de quem decide (só CSS em `.vote-group`). No computador continua igual.
- **Fonte nova `senado`**, dataset `senado-plenario` ("Decisões no Plenário do Senado", tema política):
  - decisões finais: `/processo?dataInicioDeliberacao&dataFimDeliberacao` (inclui votações simbólicas);
  - votações nominais: `/votacao?dataInicio&dataFim`, com a contagem de Sim e Não no resumo;
  - só PL, PLP, PEC, PDL, PRS, MPV e PLN (requerimentos e autoridades ficam de fora por ora);
  - cada proposta agrupada pelo id do processo, com "agora / próximo passo" vindo de `senadoStatus`.
- **Câmara completa o caminho:** quando a situação na Câmara aponta o Senado, a coleta acha a proposta no Senado
  (sigla, número e ano, conferidos pela identificação de origem) e usa a situação de lá. Link novo "A proposta no
  site do Senado". Ex.: a MPV 1370/2026 aparecia "aguardando o Senado" na Câmara; o Senado mostra que já foi à sanção.
- Site: resultados novos (perdeu a validade, prejudicada, retirada), "Decisão final em" e o link de tramitação aponta
  para a Casa certa. Tipos PRS e PLN no glossário.

### Decisões
- **API nova do Senado** (`/processo`, `/votacao`). A antiga (`/materia`, `/plenario/lista/votacao`) ainda responde,
  mas se declara descontinuada desde 2025.
- A consulta ao Senado mora na coleta da Câmara (e não no site) para que o registro já saia com a situação certa e
  com o link de origem. O código de tradução é um só (`sources/senado/status.ts`), usado pelas duas fontes.
- Medidas provisórias que perdem a validade entram no feed do Senado sem "quem decidiu": ninguém votou, o prazo acabou.

### Problemas em aberto
- **PEC** ganha outro número no Senado; a busca por sigla/número/ano não acha. Falta um jeito confiável de ligar as duas.
- A mesma proposta aparece no feed da Câmara e no do Senado como assuntos separados (ids diferentes).
- A situação do Senado para de mudar quando o texto vai ao Presidente; sanção e veto ainda não são acompanhados.

### Próximos passos
- Vetos (`/materia/vetos/{ano}` ou equivalente na API nova) e "virou lei" vindo da sanção.
- Banco Central (item 3 de `FONTES-CANDIDATAS.md`).

---

## 2026-10-31 · Sessão 9: camada 1, comida, água e esgoto

### O que foi feito
- Primeiro item da ordem de `FONTES-CANDIDATAS.md`. Assunto novo **"Comida, água e esgoto"** ("Falta o básico para
  muita gente?"), primeiro da home, com o tema novo `condicoes-de-vida` e `layer: 'necessidades-basicas'`.
- 5 indicadores da PNAD Contínua anual, só configuração em `series.ts` (Brasil e UFs):

  | id | tabela | último valor (Brasil) |
  |---|---|---|
  | `inseguranca-alimentar-grave` (fome, destaque da home) | 9552 | 3,1% (2024) |
  | `inseguranca-alimentar` (todos os níveis) | 9552 | 25,8% (2024) |
  | `agua-rede-geral` | 6731 | 85,3% (2025) |
  | `agua-todo-dia` (entre quem tem rede) | 6732 | 88,0% (2025) |
  | `esgoto-rede` | 7192 | 69,7% (2025) |
- Pares "leia junto": fome ↔ insegurança alimentar; água da rede ↔ água todo dia.
- `SidraProcessor` ganhou `somarCategorias`: esgoto pela rede = "rede geral ou pluvial" + "fossa séptica ligada à
  rede", que é como o IBGE conta. A soma é arredondada para não carregar erro de ponto flutuante. Se vier mais de uma
  categoria sem a opção ligada, a coleta registra um problema em vez de gravar um valor por cima do outro.

### Decisões
- **Percentual de pessoas, não de domicílios.** "De cada 100 pessoas" é mais fácil de ler.
- **A tabela 7190, do levantamento, estava errada para "a água chega todo dia?"**: ela mede só quem tem rede mas
  usa outra fonte. A certa é a 6732. O documento de fontes foi corrigido.
- Fome primeiro e em destaque: é a necessidade mais básica. Sem `bands`, porque não há meta oficial com o mesmo
  recorte. O Marco do Saneamento (90% de esgoto coletado e tratado até 2033) mede outra coisa (tratamento), então não
  vira linha de referência no gráfico.
- Cuidados escritos em cada indicador: falta 2020 e 2021 (o IBGE não divulgou o tema na pandemia), rede não garante
  água todo dia, ligação à rede não garante tratamento, fossa séptica pode ser adequada no campo, margem de erro.

### Problemas em aberto
- **"Caiu 0,4 ponto (piorou)"** na água da rede (85,7 → 85,3) provavelmente está dentro da margem de erro. As tabelas
  trazem o coeficiente de variação (variáveis "Coeficiente de variação - ..."). Isso torna a ideia da sessão 3
  (variação com significância) mais urgente, agora para as séries anuais também.
- Gráfico com 2 pontos (insegurança alimentar 2023–2024) mostra só um rótulo de ano no eixo.
- O print do Chrome headless desenha o gráfico com largura errada no celular. Medido no Playwright: o gráfico tem
  305 px e a página não rola para o lado. Para conferir celular, usar Playwright.

### Verificado
- Coleta: 1300 registros, 0 problemas. typecheck, `ingest --list` e build ok. Home, assunto (desktop) e celular.

### Próximos passos
1. Senado (item 2 da ordem de `FONTES-CANDIDATAS.md`).
2. Significância das variações usando o coeficiente de variação do IBGE.

---

## 2026-10-30 · Sessão 8: levantamento de fontes para ampliar a coleta

### O que foi feito
- Pedido do autor: buscar todas as fontes possíveis. Resultado em `docs/FONTES-CANDIDATAS.md`, com prioridade,
  acesso, endereço e assunto de cada uma.
- Cerca de 50 endereços **testados de verdade** (de conexão no Brasil), não tirados só da documentação.

### Achados
- **O Banco Central voltou a responder** (SGS e Olinda/Focus). Na sessão 1 recusava. O bloqueio de antes era
  provavelmente de rede, e o servidor já sai por um proxy no Brasil.
- **Senado tem API aberta e completa** (votações, situação atual das matérias, vetos). É a continuação natural da
  sessão 7.
- **SIDRA tem as tabelas da camada 1** (segurança alimentar 9552, água 6731, esgoto 7192, falta d'água 7190) e de
  desigualdade (Gini 7435). Entram só com configuração.
- Saíram do ar ou mudaram: API do Atlas da Violência, CKAN do OpenDataSUS, painel do TerraBrasilis; o PDET (CAGED)
  não abre conexão.
- Portal da Transparência, dados.gov.br e DataJud pedem chave gratuita: decisão do autor (criar as contas).
- MapBiomas e SEEG bloquearam acesso automático e não são órgãos públicos: ficam de fora, pela regra do projeto.

### Próximos passos
Seguir a "Ordem sugerida" do documento: tabelas do SIDRA da camada 1 → Senado → Banco Central → calendário do IBGE.

---

## 2026-10-30 · Sessão 7: "agora" e "próximo passo" de cada proposta votada

### Pedido do autor
"Aprovada" na lista da Câmara não dizia se a proposta estava aprovada de verdade ou se ainda faltava, por exemplo, o
Senado. Pedido: mostrar o passo atual e o próximo.

### O que se viu nos dados
- Das 14 propostas da coleta anterior, **5 marcadas "Aprovada" continuavam paradas em comissões da Câmara**: o que
  tinha sido aprovado era só um pedido de urgência. Outras já estavam no Senado, uma com o Presidente e uma já tinha
  virado lei.
- A API da Câmara informa a situação atual (`/proposicoes/{id}` → `statusProposicao`: código, texto oficial, órgão,
  data). O destino depois do Plenário aparece no despacho "A matéria vai ao Senado Federal / à sanção / à
  promulgação" (`/proposicoes/{id}/tramitacoes`). A situação sozinha às vezes não basta: o PL 1.435/2023 aparece
  como "Aguardando Autógrafos na Mesa", mas o despacho diz que ele vai à sanção.
- O campo `descricaoSituacao` de cada tramitação antiga não é histórico (vem com a situação de agora); por isso só
  o texto do despacho é usado.

### O que foi feito
- **Contrato** (`packages/core/src/records.ts`): `EventSubject.status` com `now` e `next` (`SubjectStage`: texto
  simples, `where` = Câmara/Senado/Congresso/Presidência/resultado, e `step` = id da etapa no diagrama), `done` e
  `official` (o texto da origem, sem reescrever). Serve para o Senado quando ele entrar.
- **Coleta da Câmara** (versão 0.2.0): busca a situação e as tramitações uma vez por proposição em cada execução.
  `camara-votacoes/status.ts` traduz o código de situação em "agora/próximo" (arquivada, virou lei, no Senado, com o
  Presidente, pronta para o Plenário, em comissão...). Se a consulta falhar, a votação segue sem a situação.
- **Lista**: cada proposta mostra "Agora" e "Próximo passo" com o selo de quem cuida. A barra lateral passou a ter a
  cor de **onde a proposta está agora** (antes: quem fez a última votação). Votação de requerimento ganhou o aviso
  "(um pedido sobre o andamento, não o texto)".

### Decisões
- A tradução fica **na coleta** e o front só exibe: é a regra das DTOs genéricas (o front não conhece a Câmara).
- Simplificação assumida, igual à do diagrama: "Senado vota; se mudar o texto, volta para a Câmara". Para projetos que
  começaram no Senado e voltam para lá, o "se mudar" não se aplica; o texto oficial continua disponível.
- Depois que vai ao Senado, a Câmara só atualiza a situação quando o texto volta ou vira lei. Isso está nas
  limitações da fonte. A coleta do Senado resolve.

### Verificado
- Coleta: 39 registros, 0 problemas. typecheck, `ingest --list` e build ok. Tela no desktop e a 375 px (Chrome
  headless) sem rolagem horizontal.

### Próximos passos
1. Clicar no passo e abrir o diagrama já na etapa (`step` já vem no dado).
2. Senado: votações e situação das propostas que saíram da Câmara.
3. Itens anteriores: significância estatística nas variações da PNAD; camada 1 (necessidades básicas).

---

## 2026-10-30 · Sessão 6: 502 em /api no ar e coleta do IBGE no servidor

### O que foi feito
- `/api/*` dava 502 desde 28/10. Causa: a parada noturna do backup reinicia `api` e `ingest`, e os dois voltaram com
  IPs trocados. O nginx do `web` só resolve o nome `api` quando sobe, então seguiu mandando para o IP antigo (agora do
  `ingest`), que recusa a conexão.
- `apps/web/nginx/default.conf`: `resolver 127.0.0.11` (DNS do Docker) e `proxy_pass` com variável, para resolver
  `api` a cada requisição. Testado localmente recriando a API com outro IP.
- No ar, reiniciar o `web` resolveu na hora; o ajuste evita que volte.

- **Coleta do IBGE falhava no ar** (`fetch failed` = `UND_ERR_CONNECT_TIMEOUT`). O `servicodados.ibge.gov.br` não
  aceita conexão do servidor (fora do Brasil): nem abre o TCP, com ou sem IPv6. De conexão no Brasil responde na hora.
  A Câmara funciona de qualquer lugar.
- `docker-compose.yml`: `INGEST_HTTPS_PROXY` opcional no `ingest` (vira `HTTPS_PROXY` + `NODE_USE_ENV_PROXY=1`, que o
  `fetch` do Node 24 entende sem dependência nova). No ar, aponta para um proxy de saída num servidor nosso no
  Brasil, liberado só para domínios `gov.br`/`leg.br`. Depois disso: IBGE localidades 5598 registros, SIDRA 600, 0
  problemas.

### Decisões
- **Proxy de saída não é "contornar bloqueio"** no sentido do `CLAUDE.md`: a regra existe para não depender de truque
  que a fonte possa fechar a qualquer momento (retrabalho a cada correção do lado deles). Aqui a requisição sai de
  verdade de uma máquina nossa no Brasil, com o User-Agent honesto do projeto, como sairia de qualquer usuário daqui.
  Proxy comercial, rodízio de IP ou disfarce de navegador continuam proibidos.
- Todas as fontes da coleta passam pelo proxy quando ele está ligado (são todas brasileiras); se entrar fonte de fora,
  rever (`NO_PROXY`).

---

## 2026-10-27 · Sessão 5: publicação em brasil.poncio.dev com deploy a cada push

### O que foi feito
- **`Dockerfile` único com estágios**: `deps` (um `npm ci` só) → `check` (typecheck + build do front) → alvo `node`
  (API e coleta, só dependências de produção, TypeScript direto pelo tsx) e alvo `web` (nginx com
  `apps/web/nginx/default.conf`, que repassa `/api/` para a API). O `tsx` passou a ser dependência de `@sb/api` e
  `@sb/ingest`, porque roda em produção.
- **`docker-compose.yml`**: `api`, `ingest` e `web` (porta 8090) sobre o volume `data` (`SB_DATA_DIR=/data`).
  O `ingest` coleta todas as fontes ao subir e depois a cada `INGEST_INTERVAL` segundos (padrão 6 h). Isso cumpre o
  "agendar a coleta" dos próximos passos.
- O servidor acompanha a `main` e reconstrói as imagens quando o commit muda: um push aparece no ar em poucos minutos.

### Decisões
- **Build leve para servidor pequeno (1 GB)**: a primeira versão tinha dois Dockerfiles, e o mesmo `npm ci` rodava duas
  vezes em paralelo, com a imagem Node gravada duas vezes (api e ingest). Agora as dependências são instaladas uma
  vez, só a `api` constrói a imagem e o `ingest` a reaproveita (`pull_policy: never`).
- **typecheck dentro do build** da imagem da API: se falhar, o build falha e o container antigo continua no ar.
- **index.html sem cache, `/assets/` com cache longo**: o deploy novo aparece na hora, sem baixar tudo de novo.
- **O volume `data` entra no backup.** O banco se refaz coletando de novo, mas os brutos (`data/raw`) são a trilha
  de auditoria, e a fonte pode mudar ou tirar o dado do ar.

### Verificado
- Build e subida locais: front, `/api/sources`, `/api/feed` e a coleta (Câmara, IBGE) ok. typecheck ok.
- Um erro de tipo proposital faz o build falhar (`failed to solve`), sem trocar nada.

### Próximos passos
1. Conferir `https://brasil.poncio.dev` depois do primeiro deploy.
2. Continuar a lista de próximos passos da sessão 3 (o item "agendar a coleta" está feito).

---

## 2026-10-26 · Sessão 4: votações legíveis e "como funciona" recolhido

### Feedback do autor
- A explicação de como uma lei é feita pesa demais logo de cara: ela deve ficar num accordion.
- Na lista de votações não dava para saber o que era PEC, PLP ou PL, e faltava cor.

### Decisão do autor sobre cores (perguntado explicitamente)
- **Cor = quem decide** (Câmara verde-água, Senado azul, Congresso as duas cores, Presidência laranja), na página
  inteira. O **tipo** (PL, PEC, MPV…) é um **selo cinza escrito**, sem cor própria, para não ter duas regras de cor
  brigando na mesma página.
- Na lista, cada proposta leva a barra da cor de quem votou. Hoje tudo é verde-água (Plenário da Câmara); quando o
  Senado entrar, aparecerá em azul. A cor da lista e a do diagrama significam a mesma coisa.

### O que foi feito
- **Contrato de eventos**: `Event.subject` (assunto: id, tipo, rótulo, ementa, url) e `Event.decidedBy` viraram
  campos oficiais e validados. Isso serve para qualquer fonte futura (Senado, Congresso, DOU).
- **Coleta da Câmara**: busca o detalhe de cada votação (`/votacoes/{id}` → `proposicoesAfetadas[0]`) para obter a
  proposição principal e a ementa. Votações de requerimento recebem `category: 'procedimento'`. A proveniência
  aponta para o detalhe, que é de onde vem a ementa.
- **Lista agrupada por proposta** (`view.options.groupBySubject`): o título é a ementa. Quando a ementa é
  "Altera a Lei X, para <objetivo>", mostramos só "Para <objetivo>" (trecho literal, sem reescrever) e a ementa
  completa fica recolhida. Quando há "NOVA EMENTA:", vale a nova. As votações técnicas ficam recolhidas dentro
  da proposta.
- **Selo do tipo** ("PL Projeto de Lei ?"): o clique abre o accordion "Como uma lei é feita" já na aba do tipo
  (evento `sb:open-process`).
- **Accordion**: os módulos de assunto ficam recolhidos por padrão.
- Frase de abertura: "votou 14 propostas, em 23 votações". O número em destaque passa a ser de propostas
  (marcador `{subjects}`).

### Verificado
- Desktop e celular (375 px, sem rolagem horizontal). O clique no selo MPV abre a aba certa. typecheck e build ok.

### Problemas em aberto
- "Última votação: Aprovada" pode enganar: aprovar uma emenda não é aprovar o projeto. Próximo passo: distinguir
  a votação do texto principal ou da redação final ("aprovado na Câmara, segue para o Senado") das votações
  acessórias, usando a tramitação (`/proposicoes/{id}/tramitacoes`) e ligando ao passo do diagrama.
- Os tipos sem diagrama (PDL, PRC, REQ) aparecem como selo sem explicação.

---

## 2026-10-26 · Sessão 3: contra o viés ("leia junto") e o caminho das leis

### Princípio novo: nenhum número sozinho
Ponto levantado pelo autor: a taxa de desemprego sem a de subutilização gera viés populista (cada lado destaca o
que lhe convém). Isso virou **regra do projeto**: quando existe um indicador que muda a leitura de outro, os dois
aparecem juntos em todas as camadas.
- `DatasetDescriptor.readWith: [{ datasetId, why }]`. O front mostra:
  - na abertura: a frase do primeiro par entra na mesma linha ("5 em 100 não encontram… somando…, são 13 em 100");
  - no cartão do assunto: o valor dos pares abaixo do número principal;
  - no assunto e no dado: o aviso "Este número sozinho não conta a história toda. Leia junto:", com o porquê.
- A CLI avisa se algum `readWith` aponta para um dataset inexistente.
- Datasets novos (SIDRA, trimestre móvel): **subutilização** (6441/4118) e **informalidade** (8513/12466).
- Pares futuros previstos: inflação ↔ renda real; PIB ↔ PIB per capita; homicídios em números absolutos ↔ taxa por 100 mil.

### Diagramas do processo legislativo
- Pedido do autor: mostrar como nascem e para onde vão PL, PEC, MP etc., com cores por classificação.
- Interpretação adotada: **cor = quem decide em cada etapa** (Câmara, Senado, Congresso em conjunto, Presidência),
  com uma aba por tipo (PL, PLP, PEC, MPV, VET).
- Cores validadas com o validador de paleta (dataviz): 4 cores não passam juntas em todos os modos (violeta e azul se
  confundem no escuro). Solução: 3 cores (Câmara verde-água, Senado azul, Presidência laranja). **Congresso = as duas
  cores juntas** (barra metade verde-água, metade azul), o que é fiel: são as duas Casas. Quem propõe e os resultados
  ficam em cinza neutro (resultado não é bom nem ruim). A cor nunca está sozinha: o nome da instituição aparece escrito.
- Conteúdo como dado: `apps/web/src/content/legislativeProcesses.ts`, com etapas, caminhos ("se aprovar → passo N")
  e base legal (artigos da CF) em cada etapa. Componente genérico `ProcessFlow`, com mapa do caminho mais comum,
  legenda e etapas.
- Os assuntos ganharam `modules` (blocos editoriais que não vêm de dataset). Política usa `processo-legislativo`,
  posicionado **antes** das votações, porque dá o vocabulário para entendê-las.
- Simplificações declaradas na própria página: caminho começando pela Câmara, sem urgência nem ritos especiais.
- **Pendente: revisão do conteúdo jurídico por alguém da área** antes de qualquer divulgação.

### Problema encontrado e corrigido
- A página ficou em branco: o descriptor da Câmara no banco era anterior ao campo `readWith`. Correção estrutural:
  o front passa todo descriptor pelo schema zod do core (`api.ts`), então campos novos ganham o valor padrão mesmo
  com o banco no formato antigo.

### Ideia anotada (importante)
- O IBGE publica, para as taxas da PNAD, se cada variação é **estatisticamente significativa** (variáveis "Situação
  da variação", por exemplo 8662/8666 na tabela 6441). Usar isso no indicador de variação, com textos como "Estável
  (dentro da margem de erro)" em vez de "Caiu 0,1 ponto". É outra defesa contra a leitura enviesada.

### Próximos passos
1. Variação com significância estatística (ideia acima).
2. Ligar as votações aos diagramas: cada votação mostra o tipo (PL/PEC/MPV…) e "em que passo está" (precisa de
   `/proposicoes/{id}` e da tramitação na API da Câmara). Agrupar votações por proposição, com ementa.
3. Camada 1 (necessidades básicas), agendamento da coleta, commit inicial.

---

## 2026-10-26 · Sessão 2: leitura em camadas (UX)

### Feedback do autor
"Parece dados jogados." A home abria com uma parede de votações em juridiquês antes de a pessoa saber do que o site
trata. Pedido: aliviar o impacto inicial, deixar a pessoa ir digerindo, agrupar no começo e aprofundar aos poucos.

### Decisão: profundidade progressiva, como uma notícia
1. **Home, "O Brasil hoje, em poucas frases"**: uma frase por assunto, em português comum, gerada dos dados. Sem gráfico.
2. **Home, "Escolha um assunto"**: cartões com **perguntas** ("Os preços estão subindo muito?"), um número, uma
   mini-tendência e o link. Assuntos sem dados aparecem como "Em breve".
3. **Página do assunto** (`#/assunto/:id`): cada indicador com frase → número → gráfico → explicação simples.
4. **Página do dado**: frase e gráfico no topo. Ficha técnica e auditoria ficam **recolhidas** (e só são buscadas
   quando a pessoa abre).
- As camadas do IPS e o motivo de não ter nota única foram para um bloco recolhível "Como este site organiza…".

### Como ficou plugável
- `DatasetDescriptor.summary`: `template` com marcadores ({value}, {abs}, {sign}, {round}, {period}, {count}, {days}),
  `bands` (contexto factual por faixa de valor), `signWords`, `windowDays` e `compareHistory`.
- `DatasetDescriptor.featured`: o dataset que representa o assunto na home.
- `apps/web/src/config/topics.ts`: assuntos como perguntas. O dataset entra no assunto pelo `theme`.
- `lib/summarize.ts` monta as frases de qualquer dataset. Ele inclui a comparação automática com o histórico
  ("É o menor valor em pelo menos N anos" / "Empata com…"), só quando é verdade nos dados carregados.
- `api.ts` ganhou cache em memória por URL: resumo, cartão e gráfico pedem o mesmo dado uma vez só.

### Cuidados de redação (regra daqui em diante)
- Frases factuais, sem adjetivo de juízo. Contexto só quando há referência oficial (meta do CMN) ou dado comparável.
- Valor negativo previsto: os templates usam {sign}/{abs} ("subiram/caíram") em vez de "subiram {value}".

### Verificado no navegador
- Home, assunto e dado no desktop (escuro) e no celular (claro, 375 px). Nenhuma página estoura a largura.
- typecheck e build ok.

### Problemas em aberto
- **Votações continuam em juridiquês** na página de Política ("Aprovada a Subemenda Substitutiva…"). É o próximo
  ponto que mais pesa na experiência. Opções: (a) agrupar votações por proposição e mostrar a ementa (o que a lei faz),
  buscando `/proposicoes/{id}` na Câmara; (b) resumo simples por LLM, com revisão e proveniência. Recomendação: começar
  por (a), que é dado oficial, e só usar (b) depois.
- Quando o descriptor muda, o navegador só vê a versão nova depois de recarregar a página (cache em memória). Isso é
  aceitável por enquanto.

### Próximos passos
1. Política legível: agrupar por proposição + ementa (opção a acima).
2. Camada 1 (necessidades básicas): saneamento, insegurança alimentar, homicídios.
3. Agendar a coleta.

---

## 2026-10-26 · Sessão 1: concepção e fundação

### Origem da ideia
Conversa sobre fontes públicas de dados do Brasil (IBGE, TSE, Câmara, Senado, DATASUS, INEP, SICONFI, BCB…)
evoluiu para: **uma página "Situação do Brasil" com a atualização máxima que cada fonte permite**, mais uma
linha do tempo política (presidentes, parlamentares, mandatos, vetos, derrubadas, tributos criados/extintos).

Motivação do autor, nas palavras dele: fazer algo em vez de só ver um país com potencial perdendo oportunidades.

### Público e tom (decidido)
- **Brasileiro médio**: dados sólidos, explicações coerentes, pouca ambiguidade, **sem clubismo**.
- **Um resumo para quem tem pouca instrução também serve muito.** Daí a regra: todo dataset tem
  `explanation.simple` (frases curtas, sem jargão) e `explanation.technical` (para auditar).
- A confiança vem da **auditabilidade**: cada número se desmonta em registro → consulta original → bruto arquivado.

### "Nota Brasil" (decidido: só camadas por enquanto)
- Proposta do autor: uma "nota" em camadas, inspirada na pirâmide de Maslow.
- Discussão: Maslow é contestado na psicologia. O **Índice de Progresso Social (IPS)** tem a mesma ideia
  (necessidades básicas → fundamentos do bem-estar → oportunidades) com metodologia reconhecida, e existe o IPS Brasil
  por município. **Adotamos a estrutura do IPS.**
- Riscos levantados: pesos são juízo de valor (vira alvo político); "momentânea" engana porque os dados têm idades
  diferentes; a normalização muda o resultado.
- Decisão: **mostrar só camadas, sem nota única no topo**, por enquanto. Quando houver nota: pesos ajustáveis pelo
  usuário, régua explícita (padrão: comparação com os últimos 10 anos do próprio Brasil), idade do dado visível.
- Na arquitetura, a nota será **um processador derivado** (lê DTOs, emite DTOs com proveniência). Não muda a fundação.
- Já preparado no catálogo: `DatasetDescriptor.layer` e `DatasetDescriptor.polarity` (maior-melhor / menor-melhor / neutro).

### Arquitetura (decidido)
Pedido do autor: Node + React + TypeScript; um back só de processamento; **cada origem tem seu processador que converte
para uma DTO genérica**; fontes muito bem documentadas, e essa documentação também aparece no front; telas reduzidas a
componentes mínimos e agnósticos; POO com interfaces guiando as leituras base; **maximizar o formato de entrada para
plugar coisas com baixa manutenção**.

Implementado (detalhes em `docs/ARQUITETURA.md`):
- Monorepo npm workspaces: `packages/core` (DTOs zod + catálogo), `packages/storage` (SQLite nativo do Node + arquivo
  de brutos), `apps/ingest` (framework + fontes), `apps/api` (HTTP só leitura), `apps/web` (Vite + React).
- **3 DTOs genéricas**: `Observation` (número × período × território), `Event` (algo aconteceu numa data),
  `Entity` (algo que existe no tempo). Todas com `provenance` obrigatória.
- **Documentação como dado**: `SourceManifest` e `DatasetDescriptor` são validados, gravados e exibidos no front.
- `BaseProcessor` (classe abstrata) cuida de proveniência e validação; a subclasse só implementa `collect()`.
- **Processadores parametrizáveis**: `SidraProcessor` é um só para qualquer tabela do IBGE; novo indicador = uma
  entrada em `series.ts`, sem código.
- **Auto-descoberta**: toda pasta em `apps/ingest/src/sources/<nome>/index.ts` vira fonte. Nada a registrar à mão.
- **Bruto arquivado**: toda resposta HTTP vai para `data/raw/<sha256>`; o registro guarda o hash; a API serve `/api/raw/:hash`.
- Front: `DatasetView` escolhe a view pelo `descriptor.view.type`. Cada view declara a consulta que precisa e
  renderiza qualquer dataset do seu tipo. Opções específicas vêm de `descriptor.view.options` (por exemplo, linhas de referência).

Escolhas técnicas e motivos:
- **SQLite nativo (`node:sqlite`)**: zero dependência nativa para compilar e um arquivo só. Trocar por Postgres depois
  é uma mudança só em `packages/storage`. Emite um ExperimentalWarning no Node 24, que é inofensivo.
- **tsx** para rodar TS no back (em vez do type stripping nativo) para permitir parameter properties e não depender
  de flags experimentais.
- **TypeScript 5.9** fixado: o npm já oferece o 7.x (o port nativo em Go), mas ainda não vale o risco.
- **zod 4** para validar DTOs e manifestos em tempo de execução: o processador nunca grava lixo.
- API em `node:http` puro com roteador mínimo (só GET): menos dependências, e a API é só leitura.
- Roteamento do front por hash: funciona em qualquer hospedagem estática.

### Fontes implementadas
| id | o quê | tipo | estado |
|---|---|---|---|
| `ibge-sidra` | IPCA 12 meses, IPCA mensal, desocupação (PNAD) | observation | ok, 360 registros |
| `ibge-localidades` | 27 UFs + 5.571 municípios (chave de cruzamento) | entity | ok |
| `camara-votacoes` | votações do Plenário da Câmara (janela padrão de 30 dias, `--opt dias=N`) | event | ok |

### Problemas encontrados
- **Banco Central (api.bcb.gov.br) rejeita as requisições daqui** (página "Requisição inválida" / HTTP 502), tanto
  com curl puro quanto com outros cabeçalhos. **Não tentamos contornar o bloqueio** (seria evasão de controle anti-robô).
  Pendente: entender o motivo (possível WAF/geobloqueio do IP, ou exigência de parâmetros novos) e usar o canal
  oficial certo (Olinda/OData, ou rodar de um IP brasileiro). Selic e câmbio ficam para depois.
- Endpoint de séries do IBGE: com vários níveis territoriais, usar `localidades=N1[all]|N3[all]`.
- Preview no navegador do app desktop subiu o dev server do projeto anterior (bonesandcoins) por cache da configuração.
  O servidor foi parado. A verificação visual fica para a próxima sessão.

### Verificado
- Ingestão completa: 3 fontes, cerca de 6 mil registros, 0 registros inválidos.
- API: `/api/sources`, `/api/datasets/:id/records`, `/api/feed`, `/api/raw/:hash` (200, conteúdo bruto) e 404 de dataset inexistente.
- `npm run typecheck` limpo nos 5 pacotes; `vite build` ok (243 kB de JS, 76 kB gzip).
- **Não verificado ainda: a renderização no navegador.**

### Próximos passos (ordem sugerida)
1. Verificar o front no navegador (claro/escuro, celular) e corrigir o que aparecer.
2. Agendar a coleta (cron/systemd ou GitHub Actions) para o "atualização máxima" virar realidade.
3. Fontes da camada **necessidades básicas**: saneamento e água (SNIS/SINISA ou PNAD), insegurança alimentar,
   homicídios (Atlas da Violência / SIM). Marcar `layer` nos descriptors.
4. Linha do tempo política: Senado (votações, vetos), deputados e senadores por legislatura, normas do DOU/Planalto.
5. BCB (Selic, câmbio, Focus) depois de resolver o bloqueio pelo canal oficial.
6. Explicação simples das votações (hoje é o texto técnico da Câmara): avaliar um LLM com revisão e guardar como
   campo derivado com proveniência.
7. Testes automatizados para os parsers (por exemplo, `parsePeriod` do SIDRA) e para o contrato das DTOs.
