import type { DatasetDescriptor, DatasetDescriptorInput, TerritoryLevel } from '@sb/core';
import { BaseProcessor, type Emission } from '../../framework/BaseProcessor.ts';
import type { RunContext } from '../../framework/Processor.ts';

const API = 'https://www.ipeadata.gov.br/api/odata4';

/** Níveis do Ipeadata (`NIVNOME`) → nossos níveis. Os códigos de região e UF já são os do IBGE. */
const NIVEIS: Record<string, TerritoryLevel> = { Brasil: 'pais', Regiões: 'regiao', Estados: 'uf', Municípios: 'municipio' };

/** Uma série do Ipeadata = um dataset nosso. Adicionar indicador = adicionar uma destas. */
export interface IpeadataSeries {
  /** Código da série no Ipeadata (SERCODIGO). Ex.: "IDHM" */
  codigo: string;
  /** Níveis a guardar; o resto é ignorado (algumas séries trazem "Outros Países"). */
  niveis: (keyof typeof NIVEIS)[];
  descriptor: Omit<DatasetDescriptorInput, 'sourceId' | 'kind'>;
}

interface Valor {
  SERCODIGO: string;
  /** "2024-01-01T00:00:00-03:00" */
  VALDATA: string;
  VALVALOR: number | null;
  NIVNOME: string;
  TERCODIGO: string;
}

/** Processador genérico para a API do Ipeadata (OData v4), configurado por séries anuais. */
export class IpeadataProcessor extends BaseProcessor {
  private readonly descriptors: DatasetDescriptor[];

  constructor(private readonly series: IpeadataSeries[]) {
    super(
      {
        id: 'ipeadata',
        name: 'Ipeadata (API de séries)',
        publisher: 'Instituto de Pesquisa Econômica Aplicada (Ipea)',
        homepage: 'https://www.ipeadata.gov.br/',
        docsUrl: 'https://www.ipeadata.gov.br/api/',
        license: 'Dados públicos; uso livre com citação da fonte (Ipea e o produtor original de cada série).',
        access: {
          method: 'api-rest',
          auth: 'nenhuma',
          notes: 'O Ipeadata reúne séries de vários órgãos. Cada série tem um código (SERCODIGO) e diz quem a produz.',
        },
        publishFrequency: 'anual',
        coverage: { territorial: ['pais', 'regiao', 'uf'], temporal: 'Varia por série.' },
        limitations: [
          'O Ipeadata republica séries de outros órgãos: o número pode chegar aqui depois de sair na fonte original.',
          'O valor guardado é sempre o da última coleta; revisões trocam números já publicados.',
        ],
      },
      '0.1.0',
    );
    this.descriptors = series.map((s) => this.describe({ ...s.descriptor, kind: 'observation' }));
  }

  datasets(): DatasetDescriptor[] {
    return this.descriptors;
  }

  protected async *collect(ctx: RunContext): AsyncIterable<Emission> {
    for (const s of this.series) {
      const datasetId = s.descriptor.id;
      const url = `${API}/ValoresSerie(SERCODIGO='${encodeURIComponent(s.codigo)}')`;
      let res;
      try {
        res = await ctx.http.getJson<{ value: Valor[] }>(url, { timeoutMs: 90_000 });
      } catch (err) {
        ctx.issue(`${datasetId}: ${(err as Error).message}`);
        continue;
      }
      let n = 0;
      for (const v of res.data.value) {
        if (!s.niveis.includes(v.NIVNOME as keyof typeof NIVEIS)) continue;
        const level = NIVEIS[v.NIVNOME]!;
        // O Ipeadata usa "0" para o Brasil; no site o Brasil é "1", como no IBGE.
        const code = level === 'pais' ? '1' : v.TERCODIGO;
        const year = v.VALDATA.slice(0, 4);
        yield this.emit(datasetId, res.origin, {
          kind: 'observation',
          id: `${datasetId}:${level}:${code}:${year}`,
          period: { start: `${year}-01-01`, end: `${year}-12-31`, label: year },
          territory: { level, code, ...(level === 'pais' ? { name: 'Brasil' } : {}) },
          value: typeof v.VALVALOR === 'number' && Number.isFinite(v.VALVALOR) ? v.VALVALOR : null,
          dimensions: { ipeaSerie: s.codigo },
        });
        n++;
      }
      ctx.log(`${datasetId}: ${n} observações`);
    }
  }
}
