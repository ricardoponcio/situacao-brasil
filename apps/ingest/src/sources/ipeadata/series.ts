/**
 * Séries do Ipeadata coletadas. Para adicionar uma, ache o código em
 * https://www.ipeadata.gov.br/api/odata4/Metadados (campo SERCODIGO) e acrescente um item aqui.
 */
import type { IpeadataSeries } from './IpeadataProcessor.ts';

const ATLAS = 'https://www.atlasbrasil.org.br/';

/** Faixas oficiais do Atlas do Desenvolvimento Humano no Brasil (as mesmas da ONU a partir de 0,550). */
const FAIXAS = [
  { min: 0.8, text: 'Na escala do Atlas Brasil, isso é desenvolvimento humano muito alto (0,800 ou mais).' },
  { min: 0.7, max: 0.7999, text: 'Na escala do Atlas Brasil, isso é desenvolvimento humano alto (de 0,700 a 0,799).' },
  { min: 0.6, max: 0.6999, text: 'Na escala do Atlas Brasil, isso é desenvolvimento humano médio (de 0,600 a 0,699).' },
  { min: 0.5, max: 0.5999, text: 'Na escala do Atlas Brasil, isso é desenvolvimento humano baixo (de 0,500 a 0,599).' },
  { max: 0.4999, text: 'Na escala do Atlas Brasil, isso é desenvolvimento humano muito baixo (menos de 0,500).' },
];

const LINHAS = [
  { value: 0.7, label: 'alto' },
  { value: 0.8, label: 'muito alto' },
];

const CUIDADOS_COMUNS = [
  'Os anos de 1991, 2000 e 2010 vêm do Censo, que entrevista todas as casas. De 2012 em diante, vêm da PNAD Contínua, que é por amostra. O Ipea junta as duas partes numa série só, mas a troca de pesquisa pode causar um salto entre 2010 e 2012 que não é mudança real.',
  'Por ser pesquisa por amostra, em estados pequenos a margem de erro é maior: diferença pequena entre dois estados pode não ser real.',
  'Não é o mesmo número do IDH da ONU. O IDHM usa outros dados e outra conta, feitos para comparar lugares dentro do Brasil. Para comparar o Brasil com outros países, use o IDH da ONU.',
];

export const SERIES: IpeadataSeries[] = [
  {
    codigo: 'IDHM',
    niveis: ['Brasil', 'Regiões', 'Estados'],
    descriptor: {
      id: 'idhm',
      title: 'Desenvolvimento humano no Brasil (IDHM)',
      theme: 'desenvolvimento-humano',
      decimals: 3,
      frequency: 'anual',
      polarity: 'maior-melhor',
      territories: {
        levels: ['regiao', 'uf'],
        note: 'Regiões só a partir de 2012. Estados têm também 1991, 2000 e 2010 (anos de Censo).',
      },
      explanation: {
        simple:
          'Uma nota de 0 a 1 que junta três coisas: quanto tempo as pessoas vivem, quanto estudaram e quanto ganham. Quanto mais perto de 1, melhor. Serve para comparar o país, as regiões e os estados entre si e ao longo do tempo.',
        technical:
          'Índice de Desenvolvimento Humano Municipal (IDHM), do Atlas do Desenvolvimento Humano no Brasil (PNUD, Ipea e Fundação João Pinheiro). Média geométrica de três subíndices: Longevidade (esperança de vida ao nascer), Educação (escolaridade da população adulta, com peso 1, e fluxo escolar de crianças e jovens, com peso 2) e Renda (renda domiciliar per capita, em escala logarítmica). Série encadeada: 1991, 2000 e 2010 pelo Censo Demográfico; 2012 em diante pela PNAD Contínua. Ipeadata, série IDHM.',
      },
      view: {
        type: 'timeseries',
        options: {
          referenceLines: LINHAS,
          ranking: {
            level: 'uf',
            title: 'O Brasil entre os estados',
            intro: 'Do maior para o menor IDHM, no ano mais recente. A linha do Brasil é a média do país, que fica no meio dos estados.',
          },
        },
      },
      caveats: [
        ...CUIDADOS_COMUNS,
        'Em 2020 e 2021 o índice caiu por causa da pandemia: morreu mais gente, a esperança de vida diminuiu e a renda caiu.',
      ],
      summary: {
        template: 'Numa nota de 0 a 1, que junta tempo de vida, estudo e renda, o Brasil está em {value} ({period}).',
        bands: FAIXAS,
        compareHistory: false,
      },
      readWith: [
        {
          datasetId: 'idh-onu',
          why: 'A ONU calcula o IDH do Brasil de outro jeito, para comparar com os outros países. Os dois números são parecidos, mas não são iguais e não se misturam.',
        },
      ],
      featured: true,
      originDocs: ATLAS,
    },
  },
  {
    codigo: 'IDHMLO',
    niveis: ['Brasil', 'Regiões', 'Estados'],
    descriptor: {
      id: 'idhm-longevidade',
      title: 'IDHM: tempo de vida (longevidade)',
      theme: 'desenvolvimento-humano',
      decimals: 3,
      frequency: 'anual',
      polarity: 'maior-melhor',
      territories: { levels: ['regiao', 'uf'] },
      explanation: {
        simple:
          'A parte do IDHM que mede quanto tempo as pessoas vivem. Nota 0 seria uma vida média de 25 anos; nota 1, de 85 anos.',
        technical:
          'Subíndice Longevidade do IDHM: (esperança de vida ao nascer − 25) / (85 − 25). Ipeadata, série IDHMLO.',
      },
      view: { type: 'timeseries', options: { ranking: { level: 'uf', title: 'O Brasil entre os estados' } } },
      caveats: CUIDADOS_COMUNS.slice(0, 2),
      summary: { template: 'No tempo de vida, a nota do Brasil é {value} ({period}).', compareHistory: false },
      originDocs: ATLAS,
    },
  },
  {
    codigo: 'IDHMED',
    niveis: ['Brasil', 'Regiões', 'Estados'],
    descriptor: {
      id: 'idhm-educacao',
      title: 'IDHM: estudo (educação)',
      theme: 'desenvolvimento-humano',
      decimals: 3,
      frequency: 'anual',
      polarity: 'maior-melhor',
      territories: { levels: ['regiao', 'uf'] },
      explanation: {
        simple:
          'A parte do IDHM que mede o estudo: se os adultos terminaram a escola e se as crianças e os jovens estão na série certa para a idade.',
        technical:
          'Subíndice Educação do IDHM: média geométrica da escolaridade da população adulta (18 anos ou mais com ensino fundamental completo; peso 1) e do fluxo escolar da população jovem (frequência e conclusão de etapas por faixa de idade; peso 2). Mede quantidade de estudo, não qualidade do aprendizado. Ipeadata, série IDHMED.',
      },
      view: { type: 'timeseries', options: { ranking: { level: 'uf', title: 'O Brasil entre os estados' } } },
      caveats: [...CUIDADOS_COMUNS.slice(0, 2), 'Mede se a pessoa está na escola e até onde estudou, não se aprendeu.'],
      summary: { template: 'No estudo, a nota do Brasil é {value} ({period}).', compareHistory: false },
      originDocs: ATLAS,
    },
  },
  {
    codigo: 'IDHMRE',
    niveis: ['Brasil', 'Regiões', 'Estados'],
    descriptor: {
      id: 'idhm-renda',
      title: 'IDHM: renda',
      theme: 'desenvolvimento-humano',
      decimals: 3,
      frequency: 'anual',
      polarity: 'maior-melhor',
      territories: { levels: ['regiao', 'uf'] },
      explanation: {
        simple:
          'A parte do IDHM que mede o dinheiro: quanto cada pessoa tem por mês, em média, somando a renda da casa e dividindo por quem mora nela.',
        technical:
          'Subíndice Renda do IDHM: [ln(renda domiciliar per capita) − ln(valor mínimo)] / [ln(valor máximo) − ln(valor mínimo)], em reais de agosto de 2010. O logaritmo faz cada real a mais pesar menos para quem já ganha muito. Ipeadata, série IDHMRE.',
      },
      view: { type: 'timeseries', options: { ranking: { level: 'uf', title: 'O Brasil entre os estados' } } },
      caveats: [...CUIDADOS_COMUNS.slice(0, 2), 'É média: não mostra se a renda está concentrada em poucas pessoas.'],
      summary: { template: 'Na renda, a nota do Brasil é {value} ({period}).', compareHistory: false },
      originDocs: ATLAS,
    },
  },
];
