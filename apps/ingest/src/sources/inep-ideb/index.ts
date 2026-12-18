import type { DatasetDescriptor, DatasetDescriptorInput } from '@sb/core';
import { BaseProcessor, type Emission } from '../../framework/BaseProcessor.ts';
import type { RunContext } from '../../framework/Processor.ts';
import { readXlsx, unzip, type Sheet } from '../../framework/xlsx.ts';
import { territorioPorNome } from './territorios.ts';

const RESULTADOS = 'https://www.gov.br/inep/pt-br/areas-de-atuacao/pesquisas-estatisticas-e-indicadores/ideb/resultados';
const NOTA_2021 = 'Em 2021, na pandemia, muitas escolas aprovaram todos os alunos e parte deles não fez a prova. O INEP pede cuidado ao comparar 2021 com os outros anos.';

type Etapa = 'anos-iniciais' | 'anos-finais' | 'ensino-medio';

/** Cada etapa: o dataset e como reconhecer a aba nas duas planilhas ("Brasil (Anos Iniciais)", "UF e Regiões (AI)"). */
/** O que muda de uma etapa para outra; o resto do descriptor é comum (ver `datasets()`). */
type DescriptorEtapa = Pick<DatasetDescriptorInput, 'id' | 'title' | 'summary'> &
  Partial<Pick<DatasetDescriptorInput, 'featured' | 'readWith'>>;

const ETAPAS: { etapa: Etapa; aba: RegExp; descriptor: DescriptorEtapa }[] = [
  {
    etapa: 'anos-iniciais',
    aba: /\((anos iniciais|ai)\)/i,
    descriptor: {
      id: 'ideb-anos-iniciais',
      title: 'IDEB: do 1º ao 5º ano',
      featured: true,
      summary: {
        label: 'de 10 é a nota do 1º ao 5º ano no IDEB',
        template: 'Em {period}, a educação do 1º ao 5º ano tirou nota {value} de 10 no IDEB.',
        brief: 'A educação do 1º ao 5º ano tira nota {value} de 10 no IDEB.',
        compareHistory: false,
      },
      readWith: [
        {
          datasetId: 'ideb-ensino-medio',
          why: 'Os primeiros anos costumam ir melhor que o ensino médio. Olhe também a etapa mais fraca.',
        },
      ],
    },
  },
  {
    etapa: 'anos-finais',
    aba: /\((anos finais|af)\)/i,
    descriptor: {
      id: 'ideb-anos-finais',
      title: 'IDEB: do 6º ao 9º ano',
      summary: {
        label: 'de 10 é a nota do 6º ao 9º ano no IDEB',
        template: 'Em {period}, a educação do 6º ao 9º ano tirou nota {value} de 10 no IDEB.',
        brief: 'A educação do 6º ao 9º ano tira nota {value} de 10 no IDEB.',
        compareHistory: false,
      },
    },
  },
  {
    etapa: 'ensino-medio',
    aba: /\((em)\)/i,
    descriptor: {
      id: 'ideb-ensino-medio',
      title: 'IDEB: ensino médio',
      summary: {
        label: 'de 10 é a nota do ensino médio no IDEB',
        template: 'Em {period}, o ensino médio tirou nota {value} de 10 no IDEB.',
        brief: 'O ensino médio tira nota {value} de 10 no IDEB.',
        compareHistory: false,
      },
      readWith: [
        { datasetId: 'escola-15-17', why: 'O IDEB mede quem está na escola. Muitos jovens dessa idade nem estão estudando.' },
      ],
    },
  },
];

const ETAPA_NOME: Record<Etapa, string> = {
  'anos-iniciais': 'do 1º ao 5º ano do ensino fundamental',
  'anos-finais': 'do 6º ao 9º ano do ensino fundamental',
  'ensino-medio': 'do ensino médio',
};

/**
 * Colunas do IDEB numa aba: ano → coluna. Pelo código da linha de cabeçalho técnico (VL_OBSERVADO_AAAA) e, se
 * faltar, pelo título legível ("IDEB 2023 (N x P)"; depois do ano podem vir números de nota de rodapé).
 * O código falta de verdade em pelo menos uma aba da edição 2025 (anos finais do Brasil, 2023).
 */
function colunasIdeb(sheet: Sheet): Map<number, string> {
  const anos = new Map<number, string>();
  for (const [, row] of sheet.rows) {
    for (const [col, v] of row) {
      const codigo = /^VL_OBSERVADO_(\d{4})$/.exec(v.trim());
      if (codigo) anos.set(Number(codigo[1]), col);
    }
  }
  for (const [, row] of sheet.rows) {
    for (const [col, v] of row) {
      const titulo = /^IDEB\s+(\d{4})\d*\s*\(N x P\)/i.exec(v.replace(/\s+/g, ' ').trim());
      if (titulo && !anos.has(Number(titulo[1]))) anos.set(Number(titulo[1]), col);
    }
  }
  return anos;
}

/**
 * IDEB do INEP, para Brasil, regiões e estados, rede "Total" (pública e privada juntas).
 * Sai a cada dois anos. O link de cada edição é lido da aba de resultados da página oficial.
 */
class InepIdebProcessor extends BaseProcessor {
  constructor() {
    super(
      {
        id: 'inep-ideb',
        name: 'INEP – Índice de Desenvolvimento da Educação Básica (Ideb)',
        publisher: 'Instituto Nacional de Estudos e Pesquisas Educacionais Anísio Teixeira (INEP)',
        homepage: 'https://www.gov.br/inep/pt-br/areas-de-atuacao/pesquisas-estatisticas-e-indicadores/ideb',
        docsUrl: RESULTADOS,
        license: 'Dados abertos do INEP; uso livre com citação da fonte.',
        access: {
          method: 'download',
          auth: 'nenhuma',
          notes:
            'Planilhas (.xlsx dentro de .zip) da página de resultados do Ideb: uma do Brasil e uma de regiões e estados, com a série desde 2005. O servidor de arquivos do INEP não envia o certificado intermediário; a coleta o acrescenta (ver framework/certificados).',
        },
        publishFrequency: 'anual',
        coverage: { territorial: ['pais', 'regiao', 'uf'], temporal: '2005 em diante, a cada dois anos' },
        limitations: [
          'Sai a cada dois anos (anos ímpares), alguns meses depois da prova.',
          'Só a rede "Total" (escolas públicas e particulares juntas). As planilhas também trazem a rede pública e a particular separadas.',
          'Não há dado por município nesta coleta.',
        ],
      },
      '0.1.0',
    );
  }

  datasets(): DatasetDescriptor[] {
    return ETAPAS.map(({ etapa, descriptor }) =>
      this.describe({
        theme: 'educacao',
        layer: 'fundamentos-bem-estar',
        territories: { levels: ['regiao', 'uf'] },
        decimals: 1,
        frequency: 'bienal',
        polarity: 'maior-melhor',
        explanation: {
          simple: `Nota de 0 a 10 que o governo dá à educação ${ETAPA_NOME[etapa]}. Junta duas coisas: quanto os alunos aprendem de português e matemática, numa prova feita pelo país todo (o SAEB), e quantos passam de ano. Vale para escolas públicas e particulares juntas.`,
          technical: `Índice de Desenvolvimento da Educação Básica (Ideb), etapa ${ETAPA_NOME[etapa]}, rede Total: produto da nota média padronizada do Saeb (N, de 0 a 10) pelo indicador de rendimento (P, de 0 a 1, a partir das taxas de aprovação do Censo Escolar). Planilhas de divulgação do INEP para Brasil e para regiões e UFs, coluna "IDEB AAAA (N x P)".`,
        },
        view: { type: 'timeseries', options: {} },
        caveats: [
          'Sai a cada dois anos. Entre uma edição e outra o número não muda.',
          'Junta prova e aprovação: o IDEB pode subir porque mais alunos passaram de ano, mesmo sem aprenderem mais.',
          NOTA_2021,
          'É a média de escolas públicas e particulares. Nas particulares a nota costuma ser bem mais alta.',
        ],
        originDocs: RESULTADOS,
        ...descriptor,
        kind: 'observation',
      }),
    );
  }

  protected async *collect(ctx: RunContext): AsyncIterable<Emission> {
    // A página carrega os resultados por script, de uma aba com endereço próprio (data-url).
    const pagina = (await ctx.http.getBytes(RESULTADOS)).data.toString('utf8');
    const aba = /data-url="([^"]*\/ideb\/resultados\/[^"]+)"/.exec(pagina)?.[1];
    if (!aba) throw new Error(`Aba de resultados não encontrada em ${RESULTADOS}`);
    const html = (await ctx.http.getBytes(aba)).data.toString('utf8');

    const link = (padrao: RegExp) => {
      const anos = [...html.matchAll(padrao)].map((m) => ({ url: m[0], ano: Number(m[1]) }));
      return anos.sort((a, b) => b.ano - a.ano)[0];
    };
    const brasil = link(/https:\/\/download\.inep\.gov\.br\/[^"]*divulgacao_brasil_ideb_(\d{4})\.zip/g);
    const ufs = link(/https:\/\/download\.inep\.gov\.br\/[^"]*divulgacao_regioes_ufs_ideb_(\d{4})\.zip/g);
    if (!brasil || !ufs) throw new Error(`Planilhas do Ideb não encontradas em ${aba}`);
    ctx.log(`Ideb ${brasil.ano}: ${brasil.url} e ${ufs.url}`);

    for (const arquivo of [brasil, ufs]) {
      const zip = await ctx.http.getBytes(arquivo.url, { timeoutMs: 120_000 });
      const xlsx = Object.entries(unzip(zip.data)).find(([nome]) => nome.toLowerCase().endsWith('.xlsx'));
      if (!xlsx) {
        ctx.issue(`sem .xlsx dentro de ${arquivo.url}`);
        continue;
      }
      for (const sheet of readXlsx(xlsx[1])) {
        const etapa = ETAPAS.find((e) => e.aba.test(sheet.name));
        if (!etapa) continue;
        yield* this.aba(ctx, sheet, etapa.descriptor.id, zip.origin);
      }
    }
  }

  private *aba(ctx: RunContext, sheet: Sheet, datasetId: string, origin: Emission['origin']): Iterable<Emission> {
    const anos = colunasIdeb(sheet);
    if (anos.size === 0) {
      ctx.issue(`${sheet.name}: colunas do Ideb não encontradas`);
      return;
    }
    let n = 0;
    for (const [, row] of sheet.rows) {
      // Linhas de dado: coluna A = lugar, coluna B = rede ("Total (3)(4)" traz notas de rodapé).
      const rede = row.get('B')?.replace(/\(\d+\)/g, '').trim();
      const lugar = row.get('A');
      if (rede !== 'Total' || !lugar) continue;
      const territory = territorioPorNome(lugar);
      if (!territory) {
        ctx.issue(`${sheet.name}: lugar não reconhecido "${lugar}"`);
        continue;
      }
      for (const [ano, col] of anos) {
        const bruto = row.get(col);
        const value = bruto === undefined ? NaN : Number(bruto);
        // "-" ou vazio: não calculado naquele ano (ex.: perda de amostra em 2009)
        if (!Number.isFinite(value)) continue;
        yield this.emit(datasetId, origin, {
          kind: 'observation',
          id: `${datasetId}:${territory.level}:${territory.code}:${ano}`,
          period: { start: `${ano}-01-01`, end: `${ano}-12-31`, label: String(ano) },
          territory,
          // A planilha guarda o número com resíduo de ponto flutuante (4.5999...); o Ideb é publicado com 1 casa.
          value: Math.round(value * 10) / 10,
          dimensions: { rede: 'Total', etapa: sheet.name },
        });
        n++;
      }
    }
    ctx.log(`${datasetId} (${sheet.name}): ${n} observações`);
  }
}

export default new InepIdebProcessor();
