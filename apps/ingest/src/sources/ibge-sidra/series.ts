/**
 * Séries do SIDRA coletadas. Para adicionar um indicador do IBGE, acrescente um item aqui:
 * descubra agregado/variável em https://sidra.ibge.gov.br (ou na API /api/v3/agregados/{id}/metadados).
 */
import type { SidraSeries } from './SidraProcessor.ts';

const PNAD_MENSAL =
  'https://www.ibge.gov.br/estatisticas/sociais/trabalho/9171-pesquisa-nacional-por-amostra-de-domicilios-continua-mensal.html';

/** Aviso mostrado ao comparar estados num indicador mensal que, por estado, só sai por trimestre. */
const POR_TRIMESTRE =
  'Por estado e região, o IBGE publica este número por trimestre (jan–mar, abr–jun...), não mês a mês. Na comparação, todas as linhas, inclusive a do Brasil, são trimestrais.';

/**
 * Versão trimestral de um indicador da PNAD Contínua, com Brasil, regiões e estados. Serve à comparação
 * por território do indicador mensal (`territories.datasetId`); tema `referencia`, fora dos assuntos.
 */
function trimestral(
  agregado: number,
  variavel: number,
  id: string,
  title: string,
  base: string,
  technical: string,
): SidraSeries {
  return {
    agregado,
    variavel,
    periodos: 'all',
    niveis: ['N1', 'N2', 'N3'],
    periodType: 'trimestre',
    descriptor: {
      id,
      title: `${title} por estado (trimestral)`,
      theme: 'referencia',
      unit: '%',
      decimals: 1,
      frequency: 'trimestral',
      polarity: 'menor-melhor',
      explanation: {
        simple: `O mesmo número de "${title}", para o Brasil, cada região e cada estado, por trimestre do ano.`,
        technical,
      },
      view: { type: 'timeseries', options: {} },
      territories: { levels: ['regiao', 'uf'] },
      caveats: [
        'É pesquisa por amostra: em estados pequenos a margem de erro é maior, e diferenças pequenas entre estados podem não ser reais.',
        'Trimestre do calendário (jan–mar, abr–jun...). A série mensal do Brasil usa trimestres móveis e por isso não bate ponto a ponto com esta.',
      ],
      summary: { template: `No Brasil, ${base}`, compareHistory: false },
      originDocs: PNAD_MENSAL,
    },
  };
}

const PNAD_ANUAL =
  'https://www.ibge.gov.br/estatisticas/sociais/trabalho/17270-pnad-continua.html';

export const SERIES: SidraSeries[] = [
  {
    agregado: 1737,
    variavel: 2265,
    periodos: '-120',
    niveis: ['N1'],
    periodType: 'mes',
    descriptor: {
      id: 'ipca-12-meses',
      nextRelease: { datasetId: 'ibge-divulgacoes', key: '9256' },
      title: 'Inflação dos últimos 12 meses (IPCA)',
      theme: 'economia',
      unit: '%',
      decimals: 2,
      frequency: 'mensal',
      polarity: 'menor-melhor',
      explanation: {
        simple:
          'Mostra quanto os preços subiram, em média, nos últimos 12 meses. Se o número é 4,5%, algo que custava R$ 100 há um ano hoje custa por volta de R$ 104,50.',
        technical:
          'Variação acumulada em 12 meses do Índice Nacional de Preços ao Consumidor Amplo (IPCA), tabela SIDRA 1737, variável 2265. Cesta de famílias com renda de 1 a 40 salários mínimos, nas regiões metropolitanas e capitais pesquisadas pelo IBGE.',
      },
      view: {
        type: 'timeseries',
        options: { headline: true, referenceLines: [{ value: 3, label: 'Meta atual: 3%' }] },
      },
      caveats: [
        'A meta oficial de inflação, definida pelo Conselho Monetário Nacional, é 3% ao ano, com tolerância de 1,5 ponto para cima ou para baixo.',
        'A meta mudou ao longo do tempo (era 4,5% em 2018, por exemplo). A linha no gráfico mostra só a meta atual.',
        'É uma média: a inflação de cada família depende do que ela consome (alimentos, aluguel, transporte...).',
      ],
      featured: true,
      summary: {
        label: 'de inflação nos últimos 12 meses',
        template: 'Em 12 meses, os preços {sign} {abs} em média.',
        signWords: { up: 'subiram', down: 'caíram', flat: 'ficaram praticamente iguais' },
        bands: [
          { min: 1.5, max: 4.5, text: 'Está dentro da faixa da meta oficial (de 1,5% a 4,5%).' },
          { max: 1.5, text: 'Está abaixo do piso da meta oficial (1,5%).' },
          { min: 4.5, text: 'Está acima do teto da meta oficial (4,5%).' },
        ],
      },
      readWith: [
        {
          datasetId: 'renda-por-pessoa',
          why: 'A inflação pesa menos quando a renda sobe mais que os preços. A renda por pessoa já vem descontada da inflação.',
        },
      ],
      originDocs: 'https://www.ibge.gov.br/estatisticas/economicas/precos-e-custos/9256-indice-nacional-de-precos-ao-consumidor-amplo.html',
    },
  },
  {
    agregado: 1737,
    variavel: 63,
    periodos: '-120',
    niveis: ['N1'],
    periodType: 'mes',
    descriptor: {
      id: 'ipca-mensal',
      nextRelease: { datasetId: 'ibge-divulgacoes', key: '9256' },
      title: 'Inflação do mês (IPCA)',
      theme: 'economia',
      unit: '%',
      decimals: 2,
      frequency: 'mensal',
      polarity: 'menor-melhor',
      explanation: {
        simple:
          'Quanto os preços mudaram de um mês para o outro. Número negativo quer dizer que, em média, as coisas ficaram mais baratas naquele mês.',
        technical: 'Variação mensal do IPCA, tabela SIDRA 1737, variável 63.',
      },
      view: { type: 'timeseries', options: {} },
      caveats: ['Um mês isolado oscila muito (energia, combustível, alimentos). Para tendência, olhe o acumulado em 12 meses.'],
      summary: {
        template: 'Em {period}, os preços {sign} {abs} em relação ao mês anterior.',
        signWords: { up: 'subiram', down: 'caíram', flat: 'ficaram praticamente iguais' },
        compareHistory: false,
      },
      originDocs: 'https://www.ibge.gov.br/estatisticas/economicas/precos-e-custos/9256-indice-nacional-de-precos-ao-consumidor-amplo.html',
    },
  },
  {
    agregado: 6381,
    variavel: 4099,
    periodos: '-120',
    niveis: ['N1'],
    periodType: 'trimestre-movel',
    descriptor: {
      id: 'desocupacao',
      territories: { levels: ['regiao', 'uf'], datasetId: 'desocupacao-trimestral', note: POR_TRIMESTRE },
      nextRelease: { datasetId: 'ibge-divulgacoes', key: '9171' },
      title: 'Desemprego (taxa de desocupação)',
      theme: 'trabalho',
      unit: '%',
      decimals: 1,
      frequency: 'mensal',
      polarity: 'menor-melhor',
      explanation: {
        simple:
          'De cada 100 pessoas que querem trabalhar e estão procurando emprego, quantas não conseguiram. Quem desistiu de procurar não entra nessa conta.',
        technical:
          'Taxa de desocupação das pessoas de 14 anos ou mais na semana de referência, PNAD Contínua, trimestre móvel. Tabela SIDRA 6381, variável 4099.',
      },
      view: { type: 'timeseries', options: { headline: true } },
      caveats: [
        'Cada ponto é a média de 3 meses (trimestre móvel), por isso a taxa reage devagar.',
        'Não mostra a qualidade do trabalho (informalidade, renda). Isso vai entrar como indicador separado.',
        'Existe sazonalidade: o desemprego costuma subir no começo do ano.',
      ],
      featured: true,
      summary: {
        label: 'de quem procura trabalho não encontra',
        template: 'De cada 100 pessoas procurando trabalho, cerca de {round} não encontram.',
      },
      readWith: [
        {
          datasetId: 'subutilizacao',
          why: 'O desemprego não conta quem trabalha menos horas do que precisa, nem quem desistiu de procurar.',
        },
        {
          datasetId: 'informalidade',
          why: 'Quem trabalha sem carteira ou sem CNPJ conta como empregado, mas sem férias, INSS ou FGTS.',
        },
      ],
      originDocs: 'https://www.ibge.gov.br/estatisticas/sociais/trabalho/9171-pesquisa-nacional-por-amostra-de-domicilios-continua-mensal.html',
    },
  },
  {
    agregado: 6441,
    variavel: 4118,
    periodos: '-120',
    niveis: ['N1'],
    periodType: 'trimestre-movel',
    descriptor: {
      id: 'subutilizacao',
      territories: { levels: ['regiao', 'uf'], datasetId: 'subutilizacao-trimestral', note: POR_TRIMESTRE },
      nextRelease: { datasetId: 'ibge-divulgacoes', key: '9171' },
      title: 'Subutilização (desemprego ampliado)',
      theme: 'trabalho',
      unit: '%',
      decimals: 1,
      frequency: 'mensal',
      polarity: 'menor-melhor',
      explanation: {
        simple:
          'Uma conta mais completa que a do desemprego. Junta três grupos: quem procura emprego e não acha, quem trabalha menos horas do que gostaria e quem queria trabalhar mas não procurou (por exemplo, porque desistiu).',
        technical:
          'Taxa composta de subutilização da força de trabalho: (desocupados + subocupados por insuficiência de horas + força de trabalho potencial) ÷ força de trabalho ampliada. PNAD Contínua, trimestre móvel. Tabela SIDRA 6441, variável 4118.',
      },
      view: { type: 'timeseries', options: {} },
      caveats: [
        'O denominador é maior que o do desemprego (inclui a força de trabalho potencial), então as duas taxas não se somam.',
        'Cada ponto é a média de 3 meses (trimestre móvel).',
      ],
      summary: {
        label: 'de quem trabalha ou quer trabalhar está sem trabalho ou trabalha menos do que gostaria',
        template:
          'Somando quem trabalha menos horas do que gostaria e quem desistiu de procurar, são cerca de {round} em cada 100 pessoas que trabalham ou querem trabalhar.',
      },
      readWith: [{ datasetId: 'desocupacao', why: 'É a parte mais conhecida desta conta: quem procura e não encontra.' }],
      originDocs: 'https://www.ibge.gov.br/estatisticas/sociais/trabalho/9171-pesquisa-nacional-por-amostra-de-domicilios-continua-mensal.html',
    },
  },
  {
    agregado: 8513,
    variavel: 12466,
    periodos: '-120',
    niveis: ['N1'],
    periodType: 'trimestre-movel',
    descriptor: {
      id: 'informalidade',
      territories: { levels: ['regiao', 'uf'], datasetId: 'informalidade-trimestral', note: POR_TRIMESTRE },
      nextRelease: { datasetId: 'ibge-divulgacoes', key: '9171' },
      title: 'Trabalho informal',
      theme: 'trabalho',
      unit: '%',
      decimals: 1,
      frequency: 'mensal',
      polarity: 'menor-melhor',
      explanation: {
        simple:
          'De cada 100 pessoas trabalhando, quantas estão na informalidade: sem carteira assinada, sem CNPJ, ou ajudando a família sem receber.',
        technical:
          'Taxa de informalidade das pessoas ocupadas: empregados sem carteira (setor privado e doméstico), empregadores e conta própria sem CNPJ e trabalhadores familiares auxiliares, sobre o total de ocupados. PNAD Contínua, trimestre móvel. Tabela SIDRA 8513, variável 12466 (série desde o fim de 2015).',
      },
      view: { type: 'timeseries', options: {} },
      caveats: [
        'Informal não quer dizer ilegal: muitos trabalham por conta própria sem CNPJ.',
        'Cada ponto é a média de 3 meses (trimestre móvel).',
      ],
      summary: {
        label: 'de quem trabalha está na informalidade (sem carteira assinada ou sem CNPJ)',
        template: 'De cada 100 pessoas trabalhando, cerca de {round} estão na informalidade.',
      },
      readWith: [{ datasetId: 'desocupacao', why: 'Mostra quantos procuram trabalho e não encontram.' }],
      originDocs: 'https://www.ibge.gov.br/estatisticas/sociais/trabalho/9171-pesquisa-nacional-por-amostra-de-domicilios-continua-mensal.html',
    },
  },

  // ── Necessidades básicas (PNAD Contínua anual) ────────────────────────────────────────────
  // Percentuais de MORADORES (pessoas), não de domicílios: "de cada 100 pessoas" é mais fácil de ler.
  {
    agregado: 9552,
    variavel: 10117,
    classificacao: '1[6795]|12404[109102]',
    periodos: 'all',
    niveis: ['N1', 'N2', 'N3'],
    periodType: 'ano',
    descriptor: {
      id: 'inseguranca-alimentar-grave',
      title: 'Fome (insegurança alimentar grave)',
      theme: 'condicoes-de-vida',
      layer: 'necessidades-basicas',
      territories: { levels: ['regiao', 'uf'] },
      unit: '%',
      decimals: 1,
      frequency: 'anual',
      polarity: 'menor-melhor',
      explanation: {
        simple:
          'De cada 100 pessoas, quantas moram numa casa onde faltou comida nos últimos 3 meses: os adultos, e às vezes as crianças, ficaram sem comer ou passaram um dia inteiro sem comer por falta de dinheiro.',
        technical:
          'Percentual de moradores em domicílios particulares com insegurança alimentar grave, medida pela Escala Brasileira de Insegurança Alimentar (EBIA), com referência aos 3 meses anteriores à entrevista. PNAD Contínua, tabela SIDRA 9552, variável 10117, situação do domicílio = Total.',
      },
      view: { type: 'timeseries', options: { headline: true } },
      caveats: [
        'A pergunta é sobre os 3 meses antes da entrevista, e a resposta é de quem mora na casa (não é medição de peso ou de nutrição).',
        'A série na PNAD Contínua começa em 2023. Pesquisas anteriores (PNAD 2004, 2009, 2013 e POF 2017-2018) usaram a mesma escala, mas outra amostra; por isso não estão juntas aqui.',
        'É pesquisa por amostra: diferenças pequenas de um ano para outro podem estar dentro da margem de erro.',
      ],
      featured: true,
      summary: {
        label: 'das pessoas moram numa casa onde faltou comida',
        template: 'Cerca de {round} em cada 100 pessoas moram numa casa onde faltou comida.',
        compareHistory: false,
      },
      readWith: [
        {
          datasetId: 'inseguranca-alimentar',
          why: 'A fome é o nível mais grave. Muito mais gente vive com medo de a comida acabar ou comendo menos do que precisa.',
        },
      ],
      originDocs: PNAD_ANUAL,
    },
  },
  {
    agregado: 9552,
    variavel: 10117,
    classificacao: '1[6795]|12404[109099]',
    periodos: 'all',
    niveis: ['N1', 'N2', 'N3'],
    periodType: 'ano',
    descriptor: {
      id: 'inseguranca-alimentar',
      title: 'Insegurança alimentar (todos os níveis)',
      theme: 'condicoes-de-vida',
      layer: 'necessidades-basicas',
      territories: { levels: ['regiao', 'uf'] },
      unit: '%',
      decimals: 1,
      frequency: 'anual',
      polarity: 'menor-melhor',
      explanation: {
        simple:
          'De cada 100 pessoas, quantas moram numa casa onde a comida não estava garantida. Junta três níveis: leve (medo de a comida acabar, ou comer pior para economizar), moderado (os adultos comeram menos) e grave (faltou comida).',
        technical:
          'Percentual de moradores em domicílios particulares com insegurança alimentar leve, moderada ou grave, pela Escala Brasileira de Insegurança Alimentar (EBIA), referência de 3 meses. PNAD Contínua, tabela SIDRA 9552, variável 10117, categoria "Com insegurança alimentar".',
      },
      view: { type: 'timeseries', options: {} },
      caveats: [
        'A série na PNAD Contínua começa em 2023.',
        'É pesquisa por amostra: diferenças pequenas de um ano para outro podem estar dentro da margem de erro.',
      ],
      summary: {
        label: 'moram numa casa onde a comida não está garantida',
        template:
          'Somando todos os níveis, cerca de {round} em cada 100 pessoas moram numa casa onde a comida não estava garantida.',
        compareHistory: false,
      },
      readWith: [{ datasetId: 'inseguranca-alimentar-grave', why: 'É a parte mais grave desta conta: onde faltou comida.' }],
      originDocs: PNAD_ANUAL,
    },
  },
  {
    agregado: 6731,
    variavel: 10117,
    classificacao: '1[6795]|825[46285]',
    periodos: 'all',
    niveis: ['N1', 'N2', 'N3'],
    periodType: 'ano',
    descriptor: {
      id: 'agua-rede-geral',
      title: 'Água encanada da rede',
      theme: 'condicoes-de-vida',
      layer: 'necessidades-basicas',
      territories: { levels: ['regiao', 'uf'] },
      unit: '%',
      decimals: 1,
      frequency: 'anual',
      polarity: 'maior-melhor',
      explanation: {
        simple:
          'De cada 100 pessoas, quantas recebem água principalmente pela rede de distribuição (a água da companhia, que chega pelo cano). As outras usam poço, nascente, cisterna, caminhão-pipa ou outras formas.',
        technical:
          'Percentual de moradores em domicílios particulares permanentes cuja principal fonte de abastecimento de água é a rede geral de distribuição. PNAD Contínua anual (visita 1), tabela SIDRA 6731, variável 10117, situação do domicílio = Total.',
      },
      view: { type: 'timeseries', options: {} },
      caveats: [
        'Não ter rede não quer dizer não ter água boa: no campo, poço profundo é comum e pode ser adequado.',
        'Ter rede não quer dizer que a água chega todo dia. Veja o indicador ao lado.',
        'É pesquisa por amostra: diferenças pequenas de um ano para outro podem estar dentro da margem de erro.',
        'Não há dado de 2020 e 2021: o IBGE não divulgou este tema nesses anos, quando a coleta foi feita por telefone por causa da pandemia.',
      ],
      summary: {
        template: 'Cerca de {round} em cada 100 pessoas recebem água principalmente pela rede de distribuição.',
        compareHistory: false,
      },
      readWith: [{ datasetId: 'agua-todo-dia', why: 'Ter o cano da rede não garante que a água chega todos os dias.' }],
      originDocs: PNAD_ANUAL,
    },
  },
  {
    agregado: 6732,
    variavel: 10121,
    classificacao: '1[6795]|826[46293]',
    periodos: 'all',
    niveis: ['N1', 'N2', 'N3'],
    periodType: 'ano',
    descriptor: {
      id: 'agua-todo-dia',
      title: 'Água da rede todos os dias',
      theme: 'condicoes-de-vida',
      layer: 'necessidades-basicas',
      territories: { levels: ['regiao', 'uf'] },
      unit: '%',
      decimals: 1,
      frequency: 'anual',
      polarity: 'maior-melhor',
      explanation: {
        simple:
          'Entre as pessoas que recebem água pela rede, de cada 100, quantas têm água chegando todos os dias. As outras ficam sem água em parte da semana.',
        technical:
          'Percentual de moradores em domicílios cuja principal forma de abastecimento é a rede geral e cuja disponibilidade da rede é diária. PNAD Contínua anual, tabela SIDRA 6732, variável 10121, situação do domicílio = Total.',
      },
      view: { type: 'timeseries', options: {} },
      caveats: [
        'A conta é só entre quem recebe água pela rede. Quem não tem rede não entra.',
        'É pesquisa por amostra: diferenças pequenas de um ano para outro podem estar dentro da margem de erro.',
        'Não há dado de 2020 e 2021 (na pandemia o IBGE não divulgou este tema).',
        'A diferença entre os estados é grande. Use "Comparar com" no gráfico para ver o seu.',
      ],
      summary: {
        template: 'Entre quem recebe água da rede, cerca de {round} em cada 100 têm água todos os dias.',
        compareHistory: false,
      },
      readWith: [{ datasetId: 'agua-rede-geral', why: 'Mostra quantas pessoas têm a rede de água em primeiro lugar.' }],
      originDocs: PNAD_ANUAL,
    },
  },
  {
    agregado: 7192,
    variavel: 10133,
    classificacao: '1[6795]|11558[47930,47931]',
    somarCategorias: true,
    periodos: 'all',
    niveis: ['N1', 'N2', 'N3'],
    periodType: 'ano',
    descriptor: {
      id: 'esgoto-rede',
      title: 'Esgoto ligado à rede',
      theme: 'condicoes-de-vida',
      layer: 'necessidades-basicas',
      territories: { levels: ['regiao', 'uf'] },
      unit: '%',
      decimals: 1,
      frequency: 'anual',
      polarity: 'maior-melhor',
      explanation: {
        simple:
          'De cada 100 pessoas, quantas moram em casas com o esgoto ligado à rede (o cano da rua). As outras usam fossa, vala, ou o esgoto vai direto para rio ou terreno.',
        technical:
          'Percentual de moradores em domicílios com banheiro, sanitário ou buraco para dejeções cujo esgotamento é por "rede geral ou rede pluvial" somado a "fossa séptica ligada à rede". PNAD Contínua anual, tabela SIDRA 7192, variável 10133, situação do domicílio = Total.',
      },
      view: { type: 'timeseries', options: {} },
      caveats: [
        'Estar ligado à rede não quer dizer que o esgoto é tratado depois: isso a PNAD não pergunta.',
        'É pesquisa por amostra: diferenças pequenas de um ano para outro podem estar dentro da margem de erro.',
        'Fossa séptica não ligada à rede pode ser adequada, principalmente no campo. Ela não entra nesta conta.',
        'A conta é entre quem mora em casa com banheiro, sanitário ou buraco para dejeções (quase todo mundo).',
        'A série começa em 2019 e não há dado de 2020 e 2021 (na pandemia o IBGE não divulgou este tema).',
      ],
      summary: {
        template: 'Cerca de {round} em cada 100 pessoas moram em casas com o esgoto ligado à rede.',
        compareHistory: false,
      },
      originDocs: PNAD_ANUAL,
    },
  },

  // ── Recortes por estado (trimestrais) dos indicadores mensais de trabalho ────────────────
  trimestral(
    4099,
    4099,
    'desocupacao-trimestral',
    'Desemprego',
    'de cada 100 pessoas procurando trabalho, cerca de {round} não encontram.',
    'Taxa de desocupação das pessoas de 14 anos ou mais na semana de referência, PNAD Contínua trimestral. Tabela SIDRA 4099, variável 4099.',
  ),
  trimestral(
    4099,
    4118,
    'subutilizacao-trimestral',
    'Subutilização',
    'cerca de {round} em cada 100 pessoas que trabalham ou querem trabalhar estão subutilizadas.',
    'Taxa composta de subutilização da força de trabalho, PNAD Contínua trimestral. Tabela SIDRA 4099, variável 4118.',
  ),
  trimestral(
    8529,
    12466,
    'informalidade-trimestral',
    'Trabalho informal',
    'de cada 100 pessoas trabalhando, cerca de {round} estão na informalidade.',
    'Taxa de informalidade das pessoas de 14 anos ou mais ocupadas, PNAD Contínua trimestral. Tabela SIDRA 8529, variável 12466.',
  ),
  // --- PIB (Contas Nacionais) ---
  {
    agregado: 5932,
    variavel: 6562,
    classificacao: '11255[90707]',
    periodos: '-80',
    niveis: ['N1'],
    periodType: 'trimestre',
    descriptor: {
      id: 'pib-crescimento',
      nextRelease: { datasetId: 'ibge-divulgacoes', key: '9300' },
      title: 'Crescimento da economia (PIB)',
      theme: 'atividade-economica',
      unit: '%',
      decimals: 1,
      frequency: 'trimestral',
      polarity: 'maior-melhor',
      explanation: {
        simple:
          'O PIB é a soma de tudo o que o país produz: comida, carros, casas, serviços. Este número mostra quanto essa produção cresceu ou caiu nos últimos 12 meses, comparada aos 12 meses antes, já sem o efeito da inflação.',
        technical:
          'Taxa acumulada em quatro trimestres do índice de volume do PIB a preços de mercado, em relação aos quatro trimestres anteriores (variação real). Sistema de Contas Nacionais Trimestrais, tabela SIDRA 5932, variável 6562, setor = PIB a preços de mercado. No 4º trimestre, é igual ao crescimento do ano.',
      },
      view: { type: 'timeseries', options: { headline: true, referenceLines: [{ value: 0, label: 'Zero' }] } },
      caveats: [
        'A população também cresce. Um PIB que cresce menos que a população quer dizer que, em média, cada pessoa ficou com uma fatia menor. Veja o PIB por pessoa.',
        'PIB mede produção, não como ela é dividida: pode crescer sem que a renda da maioria melhore.',
        'O IBGE revisa os trimestres já publicados quando chegam dados mais completos; o número de um trimestre pode mudar depois.',
      ],
      featured: true,
      summary: {
        label: 'de crescimento da economia em 12 meses, já sem a inflação',
        template: 'Nos 12 meses até o {period}, a economia do país {sign} {abs}, já descontada a inflação.',
        brief: 'Em 12 meses, a economia do país {sign} {abs}, já descontada a inflação.',
        signWords: { up: 'cresceu', down: 'encolheu', flat: 'ficou praticamente parada' },
      },
      readWith: [
        {
          datasetId: 'pib-per-capita-crescimento',
          why: 'O PIB também cresce porque a população cresce. Só sobra mais para cada pessoa quando ele cresce mais rápido que a população.',
        },
      ],
      originDocs: 'https://www.ibge.gov.br/estatisticas/economicas/contas-nacionais/9300-contas-nacionais-trimestrais.html',
    },
  },
  {
    agregado: 6784,
    variavel: 9814,
    periodos: 'all',
    niveis: ['N1'],
    periodType: 'ano',
    descriptor: {
      id: 'pib-per-capita-crescimento',
      title: 'PIB por pessoa: quanto cresceu, em % (já sem a inflação)',
      theme: 'atividade-economica',
      unit: '%',
      decimals: 1,
      frequency: 'anual',
      polarity: 'maior-melhor',
      explanation: {
        simple:
          'Divide tudo o que o país produziu pelo número de moradores e mostra quanto isso cresceu ou caiu no ano, sem o efeito da inflação. Como a população aumenta todo ano, o PIB precisa crescer mais que ela para cada pessoa ter, em média, uma fatia maior. Quando o PIB cresce menos que a população, este número fica negativo.',
        technical:
          'Variação em volume do PIB per capita (PIB a preços do ano anterior dividido pela população residente, comparado ao PIB per capita do ano anterior). Sistema de Contas Nacionais, tabela SIDRA 6784, variável 9814. É, aproximadamente, o crescimento do PIB menos o crescimento da população.',
      },
      view: { type: 'timeseries', options: { referenceLines: [{ value: 0, label: 'Zero' }] } },
      caveats: [
        'É uma média: não diz como a riqueza é dividida. Pode subir mesmo que a renda da maioria fique parada.',
        'PIB por pessoa não é renda por pessoa: inclui, por exemplo, o lucro de empresas e o que vai para o governo.',
        'Sai uma vez por ano, com quase um ano de atraso. Para o ano em curso, veja o crescimento da economia por trimestre.',
      ],
      summary: {
        label: 'de crescimento do PIB por pessoa no último ano já calculado, que sai com atraso',
        template: 'Em {period}, o PIB dividido por cada morador {sign} {abs}, já descontada a inflação.',
        brief: 'No último ano medido, o PIB dividido por cada morador {sign} {abs}, já descontada a inflação.',
        signWords: { up: 'cresceu', down: 'caiu', flat: 'ficou praticamente igual' },
      },
      readWith: [
        { datasetId: 'populacao', why: 'Mostra quanto a população cresce: o PIB precisa crescer mais que isso.' },
      ],
      originDocs: 'https://www.ibge.gov.br/estatisticas/economicas/contas-nacionais/9052-sistema-de-contas-nacionais-brasil.html',
    },
  },
  {
    agregado: 6784,
    variavel: 9812,
    periodos: 'all',
    niveis: ['N1'],
    periodType: 'ano',
    descriptor: {
      id: 'pib-per-capita',
      title: 'PIB por pessoa: valor em reais (sem descontar a inflação)',
      theme: 'atividade-economica',
      unit: 'reais',
      decimals: 0,
      frequency: 'anual',
      polarity: 'neutro',
      explanation: {
        simple:
          'Tudo o que o país produziu no ano, em reais, dividido pelo número de moradores. Os valores são os da época: como os preços sobem todo ano, este número quase sempre aumenta, mesmo em ano ruim. Para saber se melhorou de verdade, veja o crescimento do PIB por pessoa.',
        technical:
          'PIB per capita a valores correntes (PIB nominal dividido pela população residente estimada pelo IBGE). Sistema de Contas Nacionais, tabela SIDRA 6784, variável 9812.',
      },
      view: { type: 'timeseries', options: {} },
      caveats: [
        'Valores sem correção pela inflação: R$ 10 mil em 2005 compravam muito mais do que R$ 10 mil hoje. Não compare anos distantes por este gráfico.',
        'Por isso a linha quase nunca cai, nem em ano de crise. Em 2015, por exemplo, o valor em reais subiu 2,9%, mas os preços subiram mais que isso: descontada a inflação, o PIB por pessoa caiu 4,3%.',
        'É uma média, não a renda de uma pessoa comum.',
      ],
      summary: {
        template: 'Em {period}, o país produziu o equivalente a {value} para cada morador.',
        brief: 'O país produz por ano o equivalente a {value} para cada morador.',
        compareHistory: false,
      },
      readWith: [
        { datasetId: 'pib-per-capita-crescimento', why: 'Mostra se o PIB por pessoa cresceu de verdade, já sem a inflação.' },
      ],
      originDocs: 'https://www.ibge.gov.br/estatisticas/economicas/contas-nacionais/9300-contas-nacionais-trimestrais.html',
    },
  },
  {
    agregado: 6784,
    variavel: 93,
    periodos: 'all',
    niveis: ['N1'],
    periodType: 'ano',
    descriptor: {
      id: 'populacao',
      title: 'População do Brasil',
      theme: 'atividade-economica',
      unit: 'mil pessoas',
      decimals: 0,
      frequency: 'anual',
      polarity: 'neutro',
      explanation: {
        simple:
          'Quantas pessoas moram no Brasil, em milhares (213.000 mil pessoas são 213 milhões). A população ainda cresce, cada vez mais devagar. Por isso o PIB precisa crescer mais que ela para que, em média, sobre mais para cada um.',
        technical:
          'População residente usada pelas Contas Nacionais no cálculo do PIB per capita (estimativas do IBGE para 1º de julho de cada ano). Tabela SIDRA 6784, variável 93.',
      },
      view: { type: 'timeseries', options: {} },
      caveats: [
        'São estimativas. O Censo de 2022 contou menos gente do que as estimativas anteriores previam; o IBGE pode revisar a série.',
      ],
      summary: {
        template: 'Em {period}, o Brasil tinha cerca de {value} morando no país.',
        compareHistory: false,
      },
      readWith: [
        { datasetId: 'pib-per-capita-crescimento', why: 'Mostra se o PIB cresceu mais rápido que a população.' },
      ],
      originDocs: 'https://www.ibge.gov.br/estatisticas/sociais/populacao/9109-projecao-da-populacao.html',
    },
  },

  // --- Educação (PNAD Contínua anual, módulo Educação) ---
  {
    agregado: 7113,
    variavel: 10267,
    classificacao: '2[6794]|58[2795]',
    periodos: 'all',
    niveis: ['N1', 'N2', 'N3'],
    periodType: 'ano',
    descriptor: {
      id: 'analfabetismo',
      title: 'Analfabetismo (15 anos ou mais)',
      theme: 'educacao',
      layer: 'fundamentos-bem-estar',
      territories: { levels: ['regiao', 'uf'] },
      unit: '%',
      decimals: 1,
      frequency: 'anual',
      polarity: 'menor-melhor',
      explanation: {
        simple:
          'De cada 100 pessoas com 15 anos ou mais, quantas não sabem ler e escrever um bilhete simples. A maioria delas é de pessoas mais velhas, que não puderam estudar quando eram crianças.',
        technical:
          'Taxa de analfabetismo das pessoas de 15 anos ou mais de idade. O IBGE considera alfabetizada a pessoa capaz de ler e escrever um bilhete simples no idioma que conhece. PNAD Contínua anual, tabela SIDRA 7113, variável 10267, sexo = Total, grupo de idade = 15 anos ou mais.',
      },
      view: { type: 'timeseries', options: {} },
      caveats: [
        'Não é uma prova: a própria pessoa, ou alguém da casa, responde se ela sabe ler e escrever.',
        'Quem sabe ler um bilhete pode ainda ter dificuldade para entender um texto mais longo. Este número não mede isso.',
        'O analfabetismo é muito maior entre os idosos. Ele cai devagar, à medida que as gerações mais novas, que foram à escola, ficam mais velhas.',
        'É pesquisa por amostra: diferenças pequenas de um ano para outro podem estar dentro da margem de erro.',
        'Não há dado de 2020 e 2021: na pandemia, a coleta foi feita por telefone e o IBGE não divulgou este tema.',
      ],
      summary: {
        label: 'das pessoas com 15 anos ou mais não sabem ler e escrever',
        template: 'Em {period}, cerca de {value} das pessoas com 15 anos ou mais não sabiam ler e escrever.',
        brief: 'Cerca de {value} das pessoas com 15 anos ou mais não sabem ler e escrever.',
        compareHistory: false,
      },
      originDocs: PNAD_ANUAL,
    },
  },
  {
    agregado: 7138,
    variavel: 10276,
    classificacao: '2[6794]|58[2792]',
    periodos: 'all',
    niveis: ['N1', 'N2', 'N3'],
    periodType: 'ano',
    descriptor: {
      id: 'escola-15-17',
      title: 'Jovens de 15 a 17 anos na escola',
      theme: 'educacao',
      layer: 'fundamentos-bem-estar',
      territories: { levels: ['regiao', 'uf'] },
      unit: '%',
      decimals: 1,
      frequency: 'anual',
      polarity: 'maior-melhor',
      explanation: {
        simple:
          'De cada 100 jovens de 15 a 17 anos, quantos estão estudando, em escola ou faculdade. É a idade de fazer o ensino médio, quando muitos largam os estudos para trabalhar.',
        technical:
          'Taxa de escolarização: percentual das pessoas do grupo de idade que frequentam escola, em qualquer etapa. PNAD Contínua anual, tabela SIDRA 7138, variável 10276, sexo = Total, grupo de idade = 15 a 17 anos.',
      },
      view: { type: 'timeseries', options: {} },
      caveats: [
        'Estar na escola não quer dizer estar na série certa: muitos jovens de 15 a 17 anos ainda estão no ensino fundamental, porque repetiram de ano.',
        'Mostra quem frequenta a escola, não o que aprende. Para o aprendizado, veja o IDEB do ensino médio.',
        'É pesquisa por amostra: diferenças pequenas de um ano para outro podem estar dentro da margem de erro.',
        'Não há dado de 2020 e 2021: na pandemia, a coleta foi feita por telefone e o IBGE não divulgou este tema.',
      ],
      summary: {
        label: 'dos jovens de 15 a 17 anos estão na escola',
        template: 'Em {period}, {round} em cada 100 jovens de 15 a 17 anos estavam na escola.',
        brief: 'Cerca de {round} em cada 100 jovens de 15 a 17 anos estão na escola.',
        compareHistory: false,
      },
      readWith: [
        {
          datasetId: 'ideb-ensino-medio',
          why: 'Estar matriculado não garante aprender. O IDEB mostra como vai o aprendizado no ensino médio.',
        },
      ],
      originDocs: PNAD_ANUAL,
    },
  },
  {
    agregado: 7138,
    variavel: 10276,
    classificacao: '2[6794]|58[99749]',
    periodos: 'all',
    niveis: ['N1', 'N2', 'N3'],
    periodType: 'ano',
    descriptor: {
      id: 'creche-0-3',
      title: 'Crianças de até 3 anos na creche',
      theme: 'educacao',
      layer: 'fundamentos-bem-estar',
      territories: { levels: ['regiao', 'uf'] },
      unit: '%',
      decimals: 1,
      frequency: 'anual',
      polarity: 'maior-melhor',
      explanation: {
        simple:
          'De cada 100 crianças de 0 a 3 anos, quantas vão à creche. A creche ajuda no desenvolvimento da criança e deixa os pais livres para trabalhar. O Plano Nacional de Educação de 2014 tinha a meta de atender pelo menos metade das crianças dessa idade.',
        technical:
          'Taxa de escolarização das crianças de 0 a 3 anos (frequência a creche ou escola). PNAD Contínua anual, tabela SIDRA 7138, variável 10276, sexo = Total, grupo de idade = 0 a 3 anos. Meta 1 do Plano Nacional de Educação (Lei 13.005/2014): atender no mínimo 50% das crianças de até 3 anos.',
      },
      view: { type: 'timeseries', options: { referenceLines: [{ value: 50, label: 'Meta do PNE: 50%' }] } },
      caveats: [
        'A creche não é obrigatória: muitas famílias preferem cuidar dos filhos em casa. Por isso o número não precisa chegar a 100.',
        'Não diz se falta vaga: parte das crianças fora da creche é porque a família não quis, parte porque não conseguiu vaga.',
        'É pesquisa por amostra: diferenças pequenas de um ano para outro podem estar dentro da margem de erro.',
        'Não há dado de 2020 e 2021: na pandemia, a coleta foi feita por telefone e o IBGE não divulgou este tema.',
      ],
      summary: {
        label: 'das crianças de até 3 anos vão à creche',
        template: 'Em {period}, {round} em cada 100 crianças de até 3 anos iam à creche.',
        brief: 'Cerca de {round} em cada 100 crianças de até 3 anos vão à creche.',
        compareHistory: false,
      },
      originDocs: PNAD_ANUAL,
    },
  },
  // --- Renda e desigualdade (PNAD Contínua anual, rendimento de todas as fontes) ---
  {
    agregado: 7533,
    variavel: 10816,
    classificacao: '1019[49243]',
    periodos: 'all',
    niveis: ['N1', 'N2', 'N3'],
    periodType: 'ano',
    descriptor: {
      id: 'renda-por-pessoa',
      title: 'Renda por pessoa (já descontada a inflação)',
      theme: 'renda',
      layer: 'oportunidades',
      territories: { levels: ['regiao', 'uf'] },
      unit: 'reais',
      decimals: 0,
      frequency: 'anual',
      polarity: 'maior-melhor',
      explanation: {
        simple:
          'Soma tudo o que as pessoas de uma casa recebem por mês (salário, aposentadoria, programas sociais, aluguel...) e divide pelo número de moradores, contando as crianças. Os valores de todos os anos estão corrigidos para os preços do último ano, então dá para comparar um ano com outro.',
        technical:
          'Rendimento médio mensal real domiciliar per capita, a preços médios do último ano (rendimento de todas as fontes). PNAD Contínua anual, tabela SIDRA 7533, variável 10816, classe de percentual = Total.',
      },
      view: { type: 'timeseries', options: {} },
      caveats: [
        'É uma média: poucas pessoas de renda muito alta puxam o número para cima. A maioria vive com menos do que isso.',
        'A cada ano novo, o IBGE corrige a série inteira para os preços desse ano. Por isso os valores dos anos antigos mudam um pouco a cada divulgação.',
        'Quem tem renda muito alta costuma declarar menos do que ganha em pesquisas como esta.',
      ],
      featured: true,
      summary: {
        label: 'por mês é a renda média de cada pessoa, contando as crianças',
        template: 'Em {period}, a renda média era de {value} por mês para cada pessoa, em valores corrigidos pela inflação.',
        brief: 'A renda média é de {value} por mês para cada pessoa, contando as crianças.',
        compareHistory: false,
      },
      readWith: [
        {
          datasetId: 'gini',
          why: 'A média pode subir só porque quem já ganha muito passou a ganhar mais. O índice de Gini mostra se a renda ficou mais bem dividida.',
        },
      ],
      originDocs: PNAD_ANUAL,
    },
  },
  {
    agregado: 7435,
    variavel: 10681,
    periodos: 'all',
    niveis: ['N1', 'N2', 'N3'],
    periodType: 'ano',
    descriptor: {
      id: 'gini',
      title: 'Desigualdade de renda (índice de Gini)',
      theme: 'renda',
      layer: 'oportunidades',
      territories: { levels: ['regiao', 'uf'] },
      decimals: 3,
      frequency: 'anual',
      polarity: 'menor-melhor',
      explanation: {
        simple:
          'Uma nota de 0 a 1 que mede como a renda está dividida entre as pessoas. Zero seria todo mundo com a mesma renda; 1 seria uma só pessoa com toda a renda do país. Quanto mais perto de zero, menos desigual.',
        technical:
          'Índice de Gini do rendimento domiciliar per capita, a preços médios do ano. PNAD Contínua anual, tabela SIDRA 7435, variável 10681.',
      },
      view: { type: 'timeseries', options: {} },
      caveats: [
        'Mede a divisão, não o tamanho da renda: o Gini pode cair mesmo num ano em que todos ficam mais pobres.',
        'Quem tem renda muito alta costuma declarar menos do que ganha em pesquisas como esta, então a desigualdade real tende a ser maior.',
        'É pesquisa por amostra: diferenças pequenas de um ano para outro podem estar dentro da margem de erro.',
      ],
      summary: {
        label: 'de 0 a 1 é a desigualdade de renda (quanto menor, menos desigual)',
        template: 'Em {period}, o índice de desigualdade de renda (Gini) foi {value}, numa escala em que 0 é todos com a mesma renda e 1 é uma pessoa com tudo.',
        brief: 'O índice de desigualdade de renda (Gini) está em {value}, numa escala de 0 a 1.',
        compareHistory: false,
      },
      readWith: [
        { datasetId: 'renda-por-pessoa', why: 'O Gini diz como a renda está dividida, não se ela aumentou.' },
        { datasetId: 'renda-10-mais-ricos', why: 'Mostra a mesma desigualdade de um jeito mais concreto: quanto fica com o topo.' },
      ],
      originDocs: PNAD_ANUAL,
    },
  },
  {
    agregado: 7527,
    variavel: 10826,
    classificacao: '1019[49255]',
    periodos: 'all',
    niveis: ['N1', 'N2', 'N3'],
    periodType: 'ano',
    descriptor: {
      id: 'renda-10-mais-ricos',
      title: 'Parte da renda que fica com os 10% mais ricos',
      theme: 'renda',
      layer: 'oportunidades',
      territories: { levels: ['regiao', 'uf'] },
      unit: '%',
      decimals: 1,
      frequency: 'anual',
      polarity: 'menor-melhor',
      explanation: {
        simple:
          'Imagine toda a renda das pessoas do país numa pilha só. Este número mostra quanto dessa pilha fica com os 10% de pessoas de renda mais alta. Se a renda fosse igual para todos, eles ficariam com 10%.',
        technical:
          'Distribuição da massa de rendimento mensal real domiciliar per capita, classe "maior que o P90" (os 10% de pessoas com maior rendimento domiciliar per capita). PNAD Contínua anual, tabela SIDRA 7527, variável 10826.',
      },
      view: { type: 'timeseries', options: { referenceLines: [{ value: 10, label: 'Se fosse igual para todos' }] } },
      caveats: [
        'Quem tem renda muito alta costuma declarar menos do que ganha em pesquisas como esta, então a parte do topo tende a ser maior do que aparece aqui.',
        'É pesquisa por amostra: diferenças pequenas de um ano para outro podem estar dentro da margem de erro.',
      ],
      summary: {
        label: 'de toda a renda fica com os 10% mais ricos',
        template: 'Em {period}, os 10% mais ricos ficavam com {value} de toda a renda das pessoas.',
        brief: 'Os 10% mais ricos ficam com {value} de toda a renda das pessoas.',
        compareHistory: false,
      },
      readWith: [{ datasetId: 'renda-40-mais-pobres', why: 'É o outro lado da mesma pilha: quanto fica com quem ganha menos.' }],
      originDocs: PNAD_ANUAL,
    },
  },
  {
    agregado: 7530,
    variavel: 10826,
    classificacao: '1042[49275]',
    periodos: 'all',
    niveis: ['N1', 'N2', 'N3'],
    periodType: 'ano',
    descriptor: {
      id: 'renda-40-mais-pobres',
      title: 'Parte da renda que fica com os 40% mais pobres',
      theme: 'renda',
      layer: 'oportunidades',
      territories: { levels: ['regiao', 'uf'] },
      unit: '%',
      decimals: 1,
      frequency: 'anual',
      polarity: 'maior-melhor',
      explanation: {
        simple:
          'Da pilha com toda a renda das pessoas do país, quanto fica com os 40% de pessoas de renda mais baixa. Se a renda fosse igual para todos, eles ficariam com 40%.',
        technical:
          'Distribuição da massa de rendimento mensal real domiciliar per capita, classe acumulada "até o P40" (os 40% de pessoas com menor rendimento domiciliar per capita). PNAD Contínua anual, tabela SIDRA 7530, variável 10826.',
      },
      view: { type: 'timeseries', options: {} },
      caveats: [
        'Inclui o que vem de programas sociais, como o Bolsa Família, que pesa muito na renda dos mais pobres.',
        'É pesquisa por amostra: diferenças pequenas de um ano para outro podem estar dentro da margem de erro.',
      ],
      summary: {
        label: 'de toda a renda fica com os 40% mais pobres',
        template: 'Em {period}, os 40% mais pobres ficavam com {value} de toda a renda das pessoas.',
        brief: 'Os 40% mais pobres ficam com {value} de toda a renda das pessoas.',
        compareHistory: false,
      },
      readWith: [{ datasetId: 'renda-10-mais-ricos', why: 'É o outro lado da mesma pilha: quanto fica com quem ganha mais.' }],
      originDocs: PNAD_ANUAL,
    },
  },
];
