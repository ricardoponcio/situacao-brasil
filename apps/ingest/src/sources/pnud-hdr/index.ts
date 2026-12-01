import type { DatasetDescriptor, Territory } from '@sb/core';
import { BaseProcessor, type Emission } from '../../framework/BaseProcessor.ts';
import type { RunContext } from '../../framework/Processor.ts';
import { parseCsv } from './csv.ts';
import { GRUPOS, nomesDosPaises } from './paises.ts';

const PAGINA = 'https://hdr.undp.org/data-center/documentation-and-downloads';
/** Usado só se a página de downloads mudar e o link não for encontrado. */
const CSV_CONHECIDO = 'https://hdr.undp.org/sites/default/files/2026_HDR/HDR26_Composite_indices_complete_time_series.csv';

const DATASET = 'idh-onu';

/**
 * Relatório de Desenvolvimento Humano da ONU (PNUD): o IDH de todos os países, ano a ano.
 * O arquivo muda de nome a cada edição; o link é lido da página oficial de downloads.
 */
class PnudHdrProcessor extends BaseProcessor {
  constructor() {
    super(
      {
        id: 'pnud-hdr',
        name: 'ONU (PNUD) – Relatório de Desenvolvimento Humano',
        publisher: 'Programa das Nações Unidas para o Desenvolvimento (PNUD), Escritório do Relatório de Desenvolvimento Humano',
        homepage: 'https://hdr.undp.org/',
        docsUrl: PAGINA,
        license: 'Dados abertos do PNUD; uso livre com citação da fonte (UNDP Human Development Report).',
        access: {
          method: 'download',
          auth: 'nenhuma',
          notes:
            'Arquivo CSV com a série completa de todos os países, publicado a cada edição do relatório. Os nomes dos países em português vêm da API de países do IBGE.',
        },
        publishFrequency: 'anual',
        coverage: { territorial: ['pais', 'grupo'], temporal: '1990 em diante' },
        limitations: [
          'A cada edição, a ONU recalcula toda a série com dados revisados e às vezes com outra conta. O número de um ano pode mudar de uma edição para outra; o site guarda sempre a edição mais recente.',
          'Alguns países não têm o índice em todos os anos (guerra, falta de dados).',
        ],
      },
      '0.1.0',
    );
  }

  datasets(): DatasetDescriptor[] {
    return [
      this.describe({
        id: DATASET,
        kind: 'observation',
        title: 'Desenvolvimento humano: o Brasil e o mundo (IDH da ONU)',
        theme: 'desenvolvimento-humano',
        decimals: 3,
        frequency: 'anual',
        polarity: 'maior-melhor',
        territories: {
          levels: ['pais', 'grupo'],
          note: 'Todos os números vêm da mesma conta da ONU, então dá para comparar países entre si.',
        },
        explanation: {
          simple:
            'Uma nota de 0 a 1 que a ONU dá a cada país, juntando três coisas: quanto tempo as pessoas vivem, quanto estudam e quanto o país produz por pessoa. Quanto mais perto de 1, melhor. Serve para comparar o Brasil com outros países.',
          technical:
            'Índice de Desenvolvimento Humano (IDH), do Relatório de Desenvolvimento Humano do PNUD. Média geométrica de três índices: saúde (esperança de vida ao nascer), educação (média de anos de estudo dos adultos e anos esperados de estudo das crianças) e padrão de vida (Renda Nacional Bruta per capita, em dólares PPC, em escala logarítmica). Série completa da edição mais recente (arquivo "Composite indices complete time series"). A posição no ranking é a publicada pela ONU para o ano mais recente.',
        },
        view: {
          type: 'timeseries',
          options: {
            referenceLines: [
              { value: 0.7, label: 'alto' },
              { value: 0.8, label: 'muito alto' },
            ],
            ranking: {
              level: 'pais',
              title: 'Posição do Brasil entre os países',
              intro: 'Do maior para o menor IDH, no ano mais recente, como a ONU publica.',
            },
          },
        },
        caveats: [
          'A ONU refaz a série inteira a cada relatório. Compare anos dentro desta mesma série, não com números de relatórios antigos.',
          'Não é o mesmo número do IDHM do Atlas Brasil. Para comparar estados e regiões, use o IDHM.',
          'Na renda, a ONU usa a renda do país dividida pela população (inclui o que vai para empresas e governo), e não a renda das famílias.',
          'Posições vizinhas podem ter diferença muito pequena: subir ou descer uma ou duas posições pode ser só arredondamento ou revisão dos dados.',
        ],
        summary: {
          template: 'Numa nota de 0 a 1, que junta tempo de vida, estudo e renda, a ONU dá ao Brasil {value} ({period}).',
          bands: [
            { min: 0.8, text: 'Na escala da ONU, isso é desenvolvimento humano muito alto (0,800 ou mais).' },
            { min: 0.7, max: 0.7999, text: 'Na escala da ONU, isso é desenvolvimento humano alto (de 0,700 a 0,799).' },
            { min: 0.55, max: 0.6999, text: 'Na escala da ONU, isso é desenvolvimento humano médio (de 0,550 a 0,699).' },
            { max: 0.5499, text: 'Na escala da ONU, isso é desenvolvimento humano baixo (menos de 0,550).' },
          ],
          compareHistory: false,
        },
        readWith: [
          {
            datasetId: 'idhm',
            why: 'Por dentro do Brasil a diferença é grande: o IDHM mostra cada região e cada estado.',
          },
        ],
        featured: true,
        originDocs: 'https://hdr.undp.org/data-center/human-development-index',
      }),
    ];
  }

  protected async *collect(ctx: RunContext): AsyncIterable<Emission> {
    const page = await ctx.http.getBytes(PAGINA);
    const link = /href="([^"]*_Composite_indices_complete_time_series\.csv)"/.exec(page.data.toString('utf8'))?.[1];
    if (!link) ctx.issue(`link do CSV não encontrado em ${PAGINA}; usando ${CSV_CONHECIDO}`);
    const csvUrl = new URL(link ?? CSV_CONHECIDO, PAGINA).toString();
    const csv = await ctx.http.getBytes(csvUrl, { timeoutMs: 120_000 });

    let nomes = new Map<string, string>();
    try {
      nomes = await nomesDosPaises(ctx.http);
    } catch (err) {
      ctx.issue(`nomes dos países (IBGE): ${(err as Error).message}; ficam os nomes em inglês`);
    }

    const rows = parseCsv(new TextDecoder('utf-8').decode(csv.data));
    const header = rows[0] ?? [];
    const col = (name: string) => header.indexOf(name);
    const iIso = col('iso3');
    const iName = col('country');
    const years = header.flatMap((h, i) => (/^hdi_\d{4}$/.test(h) ? [{ year: h.slice(4), i }] : []));
    const rankCol = header.findIndex((h) => /^hdi_rank_\d{4}$/.test(h));
    const rankYear = rankCol >= 0 ? header[rankCol]!.slice(-4) : undefined;
    if (iIso < 0 || !years.length) throw new Error(`CSV sem as colunas esperadas (iso3, hdi_AAAA) em ${csvUrl}`);

    let n = 0;
    for (const row of rows.slice(1)) {
      const iso = row[iIso];
      if (!iso) continue;
      const territory = this.territory(iso, row[iName] ?? iso, nomes);
      if (!territory) continue;
      const rank = rankCol >= 0 ? row[rankCol]?.trim() : '';
      for (const { year, i } of years) {
        const raw = row[i]?.trim() ?? '';
        if (raw === '') continue;
        const value = Number(raw);
        yield this.emit(DATASET, csv.origin, {
          kind: 'observation',
          id: `${DATASET}:${territory.level}:${territory.code}:${year}`,
          period: { start: `${year}-01-01`, end: `${year}-12-31`, label: year },
          territory,
          value: Number.isFinite(value) ? value : null,
          dimensions: { iso3: iso, ...(year === rankYear && rank ? { posicao: rank } : {}) },
        });
        n++;
      }
    }
    ctx.log(`${DATASET}: ${n} observações (${csvUrl})`);
  }

  /** País: código ISO alfa-3 (o Brasil fica "1", como em todo o site). Grupos da ONU: nível "grupo". */
  private territory(iso: string, englishName: string, nomes: Map<string, string>): Territory | null {
    if (iso === 'BRA') return { level: 'pais', code: '1', name: 'Brasil' };
    if (iso.startsWith('ZZ')) {
      const code = iso.split('.')[1] ?? iso;
      const name = GRUPOS[code];
      return name ? { level: 'grupo', code, name } : null;
    }
    return { level: 'pais', code: iso, name: nomes.get(iso) ?? englishName };
  }
}

export default new PnudHdrProcessor();
