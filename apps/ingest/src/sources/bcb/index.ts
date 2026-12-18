import type { DatasetDescriptor, DatasetDescriptorInput } from '@sb/core';
import { BaseProcessor, type Emission } from '../../framework/BaseProcessor.ts';
import type { RunContext } from '../../framework/Processor.ts';

const SGS = 'https://api.bcb.gov.br/dados/serie/bcdata.sgs';
const FOCUS = 'https://olinda.bcb.gov.br/olinda/servico/Expectativas/versao/v1/odata';

type Descriptor = Omit<DatasetDescriptorInput, 'sourceId' | 'kind'>;

/** Um ponto por dia, como a origem publica. */
interface Diario {
  date: string; // ISO
  value: number;
}

/**
 * Séries diárias viram um ponto por mês: o último dia com dado. O mês corrente fica com o dado mais recente
 * (o rótulo é a data exata, para não parecer média do mês).
 */
function ultimoDeCadaMes(points: Diario[]): Diario[] {
  const byMonth = new Map<string, Diario>();
  for (const p of points.sort((a, b) => a.date.localeCompare(b.date))) byMonth.set(p.date.slice(0, 7), p);
  return [...byMonth.values()];
}

const brDate = (iso: string) => iso.split('-').reverse().join('/');
const isoFromBr = (br: string) => br.split('/').reverse().join('-');

const DATASETS: Descriptor[] = [
  {
    id: 'selic',
    title: 'Juros básicos (Selic)',
    theme: 'economia',
    unit: '%',
    decimals: 2,
    frequency: 'irregular',
    polarity: 'menor-melhor',
    explanation: {
      simple:
        'É a taxa de juros que o Banco Central define para o país. Ela serve de base para os juros de empréstimos, financiamentos e cartão, e também para o que rende a poupança e outros investimentos. Juros altos seguram os preços, mas deixam o crédito mais caro.',
      technical:
        'Meta para a taxa Selic definida pelo Comitê de Política Monetária (Copom), em % ao ano. Série 432 do Sistema Gerenciador de Séries Temporais (SGS) do Banco Central. Um ponto por mês: o valor em vigor no último dia com dado do mês.',
    },
    view: { type: 'timeseries', options: {} },
    caveats: [
      'A Selic é a base. Os juros cobrados das pessoas (cartão, cheque especial, crediário) são bem mais altos.',
      'A Selic só muda nas reuniões do Copom, cerca de 8 por ano. Entre uma reunião e outra o número fica igual.',
    ],
    featured: false,
    summary: { template: 'Os juros básicos do país estão em {value} ao ano.' },
    readWith: [
      {
        datasetId: 'ipca-12-meses',
        why: 'Juros só pesam de verdade quando estão acima da inflação. Olhe os dois juntos.',
      },
      {
        datasetId: 'inflacao-esperada',
        why: 'O Banco Central decide os juros olhando para a inflação que vem pela frente, não só a do passado.',
      },
    ],
    originDocs: 'https://www.bcb.gov.br/controleinflacao/taxaselic',
  },
  {
    id: 'dolar',
    title: 'Preço do dólar',
    theme: 'economia',
    unit: 'reais',
    decimals: 2,
    frequency: 'diaria',
    polarity: 'menor-melhor',
    explanation: {
      simple:
        'Quantos reais custa um dólar americano. Quando o dólar sobe, ficam mais caros produtos importados e coisas que dependem dele, como combustível, trigo (pão, massas) e eletrônicos.',
      technical:
        'Taxa de câmbio PTAX de venda (R$/US$), calculada pelo Banco Central a partir das cotações do mercado. Série 1 do SGS. Um ponto por mês: a cotação do último dia útil com dado do mês.',
    },
    view: { type: 'timeseries', options: {} },
    caveats: [
      'É a cotação usada como referência pelo mercado. Quem compra dólar em espécie numa casa de câmbio paga mais.',
      'O dólar muda todo dia. O gráfico mostra um dia por mês (o último), não a média do mês.',
    ],
    summary: { template: 'Em {period}, um dólar custava {value}.' },
    readWith: [
      {
        datasetId: 'ipca-12-meses',
        why: 'Dólar alto empurra parte dos preços para cima, mas não sozinho. A inflação mostra o efeito no bolso.',
      },
    ],
    originDocs: 'https://www.bcb.gov.br/estabilidadefinanceira/historicocotacoes',
  },
  {
    id: 'inflacao-esperada',
    title: 'Inflação esperada para os próximos 12 meses',
    theme: 'economia',
    unit: '%',
    decimals: 2,
    frequency: 'diaria',
    polarity: 'menor-melhor',
    explanation: {
      simple:
        'Quanto bancos, corretoras e consultorias acham que os preços vão subir nos próximos 12 meses. O Banco Central faz essa pergunta toda semana (pesquisa Focus). É uma aposta, não um fato: serve para ver se quem acompanha a economia espera preços subindo mais rápido ou mais devagar.',
      technical:
        'Mediana das expectativas para o IPCA acumulado nos 12 meses seguintes, série suavizada, considerando todas as respostas (baseCalculo = 0). Sistema de Expectativas de Mercado (Focus) do Banco Central, recurso ExpectativasMercadoInflacao12Meses da API Olinda. Um ponto por mês: o último dia com dado do mês.',
    },
    view: {
      type: 'timeseries',
      options: { referenceLines: [{ value: 3, label: 'Meta atual: 3%' }] },
    },
    caveats: [
      'É opinião de especialistas do mercado financeiro, não previsão oficial do governo nem do Banco Central.',
      'Essas expectativas já erraram muito, para cima e para baixo. Compare com a inflação que de fato aconteceu.',
    ],
    summary: {
      template: 'Quem acompanha o mercado espera que os preços subam {value} nos próximos 12 meses.',
      bands: [
        { min: 1.5, max: 4.5, text: 'Está dentro da faixa da meta oficial (de 1,5% a 4,5%).' },
        { max: 1.5, text: 'Está abaixo do piso da meta oficial (1,5%).' },
        { min: 4.5, text: 'Está acima do teto da meta oficial (4,5%).' },
      ],
    },
    readWith: [
      { datasetId: 'ipca-12-meses', why: 'A expectativa é uma aposta. A inflação medida pelo IBGE é o que de fato aconteceu.' },
    ],
    originDocs: 'https://www.bcb.gov.br/publicacoes/focus',
  },
];

/**
 * Contas públicas: séries mensais do SGS (o dia 01 marca o mês), coletadas inteiras.
 * Convenção do Banco Central para NFSP: positivo = déficit (faltou dinheiro), negativo = superávit.
 */
const NFSP_DOCS = 'https://www.bcb.gov.br/estatisticas/estatisticasfiscais';
const NFSP_CAVEATS = [
  'Pela convenção do Banco Central, número positivo é déficit (o governo gastou mais do que arrecadou) e negativo é superávit (sobrou).',
  'Soma governo federal, INSS, estados, municípios e estatais (sem Petrobras e Eletrobras) e o Banco Central.',
  'É a soma dos últimos 12 meses, dividida pelo PIB do mesmo período. Assim um mês com gasto ou receita fora do comum não distorce tanto.',
];

const FISCAL: (Descriptor & { sgs: number })[] = [
  {
    sgs: 13762,
    id: 'divida-bruta',
    title: 'Dívida do governo (% do PIB)',
    theme: 'contas-publicas',
    unit: '%',
    decimals: 1,
    frequency: 'mensal',
    polarity: 'menor-melhor',
    explanation: {
      simple:
        'Quanto o governo deve, somando governo federal, INSS, estados e municípios, comparado com tudo o que o país produz em um ano (o PIB). Uma dívida de 80% do PIB equivale a quase 10 meses de toda a produção do país.',
      technical:
        'Dívida Bruta do Governo Geral (DBGG), metodologia utilizada a partir de 2008, em % do PIB. Governo federal, INSS e governos estaduais e municipais; não inclui o Banco Central nem as estatais. Série 13762 do SGS do Banco Central.',
    },
    view: { type: 'timeseries', options: {} },
    caveats: [
      'É a dívida bruta: não desconta o que o governo tem a receber nem as reservas em dólar. A dívida líquida, que desconta, é menor.',
      'O que pesa não é só o tamanho: importa também quanto se paga de juros sobre ela e se ela continua subindo.',
      'Quando o PIB cresce, a dívida em % do PIB pode cair mesmo sem o governo pagar nada.',
    ],
    featured: true,
    summary: {
      label: 'do PIB é o tamanho da dívida do governo',
      template: 'Em {period}, a dívida do governo equivalia a {value} de tudo o que o país produz em um ano.',
      brief: 'A dívida do governo equivale a {value} de tudo o que o país produz em um ano.',
      compareHistory: false,
    },
    readWith: [
      { datasetId: 'juros-divida', why: 'O peso da dívida depende também dos juros pagos sobre ela.' },
    ],
    originDocs: NFSP_DOCS,
  },
  {
    sgs: 5793,
    id: 'deficit-primario',
    title: 'Déficit do governo sem contar os juros (% do PIB)',
    theme: 'contas-publicas',
    unit: '%',
    decimals: 2,
    frequency: 'mensal',
    polarity: 'menor-melhor',
    explanation: {
      simple:
        'Mostra se o governo gastou mais do que arrecadou nos últimos 12 meses, deixando de fora os juros da dívida. Número positivo é déficit: faltou dinheiro. Número negativo é superávit: sobrou. O valor é comparado com tudo o que o país produz.',
      technical:
        'Necessidade de Financiamento do Setor Público (NFSP) sem desvalorização cambial, resultado primário, setor público consolidado, fluxo acumulado em 12 meses, em % do PIB. Série 5793 do SGS do Banco Central.',
    },
    view: { type: 'timeseries', options: { referenceLines: [{ value: 0, label: 'Zero: gastou o que arrecadou' }] } },
    caveats: NFSP_CAVEATS,
    summary: {
      label: 'do PIB: resultado das contas do governo em 12 meses, sem os juros (positivo = déficit)',
      template: 'Nos 12 meses até {period}, sem contar os juros da dívida, o governo {sign} o equivalente a {abs} do PIB.',
      brief: 'Em 12 meses, sem contar os juros da dívida, o governo {sign} o equivalente a {abs} do PIB.',
      signWords: {
        up: 'gastou mais do que arrecadou',
        down: 'arrecadou mais do que gastou',
        flat: 'gastou quase o mesmo que arrecadou',
      },
      compareHistory: false,
    },
    readWith: [
      { datasetId: 'deficit-nominal', why: 'Sem os juros a conta parece menor. Com os juros, é o que de fato faz a dívida crescer.' },
    ],
    originDocs: NFSP_DOCS,
  },
  {
    sgs: 5760,
    id: 'juros-divida',
    title: 'Juros pagos pela dívida pública (% do PIB)',
    theme: 'contas-publicas',
    unit: '%',
    decimals: 2,
    frequency: 'mensal',
    polarity: 'menor-melhor',
    explanation: {
      simple:
        'Quanto o governo pagou de juros sobre a dívida nos últimos 12 meses, comparado com tudo o que o país produz. Os juros sobem quando a dívida cresce e quando a Selic sobe.',
      technical:
        'Necessidade de Financiamento do Setor Público (NFSP) sem desvalorização cambial, juros nominais, setor público consolidado, fluxo acumulado em 12 meses, em % do PIB. Série 5760 do SGS do Banco Central.',
    },
    view: { type: 'timeseries', options: {} },
    caveats: NFSP_CAVEATS.slice(1),
    summary: {
      label: 'do PIB foram gastos com juros da dívida em 12 meses',
      template: 'Nos 12 meses até {period}, o governo pagou de juros o equivalente a {value} de tudo o que o país produz.',
      brief: 'Em 12 meses, o governo pagou de juros o equivalente a {value} de tudo o que o país produz.',
      compareHistory: false,
    },
    readWith: [
      { datasetId: 'selic', why: 'Boa parte da dívida paga juros que acompanham a Selic: quando ela sobe, esta conta sobe junto.' },
    ],
    originDocs: NFSP_DOCS,
  },
  {
    sgs: 5727,
    id: 'deficit-nominal',
    title: 'Déficit do governo com os juros (% do PIB)',
    theme: 'contas-publicas',
    unit: '%',
    decimals: 2,
    frequency: 'mensal',
    polarity: 'menor-melhor',
    explanation: {
      simple:
        'A conta completa: tudo o que o governo gastou, incluindo os juros da dívida, menos tudo o que arrecadou, nos últimos 12 meses. É o que falta e precisa ser pego emprestado, e por isso faz a dívida crescer. Número positivo é déficit; negativo, superávit.',
      technical:
        'Necessidade de Financiamento do Setor Público (NFSP) sem desvalorização cambial, resultado nominal (primário mais juros nominais), setor público consolidado, fluxo acumulado em 12 meses, em % do PIB. Série 5727 do SGS do Banco Central.',
    },
    view: { type: 'timeseries', options: { referenceLines: [{ value: 0, label: 'Zero' }] } },
    caveats: NFSP_CAVEATS,
    summary: {
      label: 'do PIB: resultado das contas do governo em 12 meses, com os juros (positivo = déficit)',
      template: 'Nos 12 meses até {period}, contando os juros da dívida, o governo {sign} o equivalente a {abs} do PIB.',
      brief: 'Em 12 meses, contando os juros da dívida, o governo {sign} o equivalente a {abs} do PIB.',
      signWords: {
        up: 'gastou mais do que arrecadou',
        down: 'arrecadou mais do que gastou',
        flat: 'gastou quase o mesmo que arrecadou',
      },
      compareHistory: false,
    },
    readWith: [
      { datasetId: 'deficit-primario', why: 'Separa o que é gasto do dia a dia do governo do que é juros da dívida.' },
    ],
    originDocs: NFSP_DOCS,
  },
];

const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const ultimoDia = (y: number, m: number) => new Date(Date.UTC(y, m, 0)).getUTCDate();

/** Juros, dólar, expectativas de inflação e contas públicas do Banco Central do Brasil. */
class BcbProcessor extends BaseProcessor {
  private readonly descriptors: DatasetDescriptor[];

  constructor() {
    super(
      {
        id: 'bcb',
        name: 'Banco Central do Brasil – SGS e Focus',
        publisher: 'Banco Central do Brasil',
        homepage: 'https://dadosabertos.bcb.gov.br/',
        docsUrl: 'https://dadosabertos.bcb.gov.br/dataset/sgs-sistema-gerenciador-de-series-temporais',
        license: 'Dados abertos do Banco Central; uso livre com citação da fonte.',
        access: {
          method: 'api-rest',
          auth: 'nenhuma',
          notes: 'Séries diárias do SGS aceitam no máximo 10 anos por consulta.',
        },
        publishFrequency: 'diaria',
        coverage: {
          territorial: ['pais'],
          temporal: 'Últimos 10 anos (Selic, dólar e expectativas); contas públicas desde o início de cada série (2002 a 2006).',
        },
        limitations: [
          'Selic, dólar e expectativas são diários, mas a coleta guarda um ponto por mês (o último dia com dado).',
          'Só o país inteiro: juros e dólar são os mesmos em todos os estados, e as contas públicas são as do setor público todo.',
          'As contas públicas saem com cerca de um mês de atraso, e os meses recentes podem ser revisados.',
        ],
      },
      '0.2.0',
    );
    this.descriptors = [...DATASETS, ...FISCAL.map(({ sgs: _sgs, ...d }) => d)].map((d) =>
      this.describe({ ...d, kind: 'observation' }),
    );
  }

  datasets(): DatasetDescriptor[] {
    return this.descriptors;
  }

  protected async *collect(ctx: RunContext): AsyncIterable<Emission> {
    const hoje = new Date().toISOString().slice(0, 10);
    // Janela de 10 anos menos um dia (limite do SGS para séries diárias).
    const inicio = new Date(Date.now() - (10 * 365 + 1) * 86_400_000).toISOString().slice(0, 10);

    const sgs: [string, number][] = [
      ['selic', 432],
      ['dolar', 1],
    ];
    for (const [datasetId, codigo] of sgs) {
      try {
        const res = await ctx.http.getJson<{ data: string; valor: string }[]>(
          `${SGS}.${codigo}/dados?formato=json&dataInicial=${brDate(inicio)}&dataFinal=${brDate(hoje)}`,
        );
        // A meta da Selic vem preenchida até a próxima reunião do Copom: dias futuros ficam de fora.
        const diarios = res.data
          .map((p) => ({ date: isoFromBr(p.data), value: Number(p.valor) }))
          .filter((p) => p.date <= hoje && Number.isFinite(p.value));
        yield* this.mensal(datasetId, ultimoDeCadaMes(diarios), res.origin, { serieSgs: String(codigo) });
      } catch (err) {
        ctx.issue(`${datasetId}: ${(err as Error).message}`);
      }
    }

    try {
      const filtro = `Indicador eq 'IPCA' and Suavizada eq 'S' and baseCalculo eq 0 and Data ge '${inicio}'`;
      // OData: o "$" dos parâmetros não pode ser codificado e espaço vai como %20 (o "+" dá erro 400).
      const params = Object.entries({ $filter: filtro, $select: 'Data,Mediana', $orderby: 'Data', $top: '10000', $format: 'json' })
        .map(([k, v]) => `${k}=${encodeURIComponent(v)}`)
        .join('&');
      const res = await ctx.http.getJson<{ value: { Data: string; Mediana: number }[] }>(
        `${FOCUS}/ExpectativasMercadoInflacao12Meses?${params}`,
      );
      const diarios = res.data.value.map((p) => ({ date: p.Data, value: p.Mediana }));
      yield* this.mensal('inflacao-esperada', ultimoDeCadaMes(diarios), res.origin, { pesquisa: 'Focus' });
    } catch (err) {
      ctx.issue(`inflacao-esperada: ${(err as Error).message}`);
    }

    yield* this.fiscal(ctx);
  }

  /** Séries mensais (contas públicas): o SGS manda o dia 01 de cada mês; vem a série inteira. */
  private async *fiscal(ctx: RunContext): AsyncIterable<Emission> {
    for (const { sgs, id } of FISCAL) {
      try {
        const res = await ctx.http.getJson<{ data: string; valor: string }[]>(`${SGS}.${sgs}/dados?formato=json`);
        for (const p of res.data) {
          const value = Number(p.valor);
          if (p.valor.trim() === '' || !Number.isFinite(value)) continue;
          const [, m, y] = p.data.split('/').map(Number) as [number, number, number];
          const mes = `${y}-${String(m).padStart(2, '0')}`;
          yield this.emit(id, res.origin, {
            kind: 'observation',
            id: `${id}:pais:1:${mes}`,
            period: { start: `${mes}-01`, end: `${mes}-${ultimoDia(y, m)}`, label: `${MESES[m - 1]}/${y}` },
            territory: { level: 'pais', code: '1', name: 'Brasil' },
            value,
            dimensions: { serieSgs: String(sgs) },
          });
        }
      } catch (err) {
        ctx.issue(`${id}: ${(err as Error).message}`);
      }
    }
  }

  private *mensal(datasetId: string, points: Diario[], origin: Emission['origin'], dims: Record<string, string>): Iterable<Emission> {
    for (const p of points) {
      yield this.emit(datasetId, origin, {
        kind: 'observation',
        // Um id por mês: o ponto do mês corrente é atualizado a cada coleta.
        id: `${datasetId}:pais:1:${p.date.slice(0, 7)}`,
        period: { start: p.date, end: p.date, label: brDate(p.date) },
        territory: { level: 'pais', code: '1', name: 'Brasil' },
        value: p.value,
        dimensions: { ...dims, dataReferencia: p.date },
      });
    }
  }
}

export default new BcbProcessor();
