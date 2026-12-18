/**
 * Leitor mínimo de ZIP e de planilhas .xlsx (Office Open XML), só para ler tabelas publicadas pelos órgãos.
 * Lê valores das células (texto e número); ignora fórmulas, estilos e datas. Sem dependência além do fflate.
 */
import { strFromU8, unzipSync } from 'fflate';

/** Arquivos de um .zip (o .xlsx também é um .zip), por caminho. */
export function unzip(bytes: Uint8Array): Record<string, Uint8Array> {
  return unzipSync(bytes);
}

/** Linha da planilha: coluna ("A", "DG"...) → valor como texto. */
export type Row = Map<string, string>;

export interface Sheet {
  name: string;
  /** Número da linha (1 em diante) → células. */
  rows: Map<number, Row>;
}

const decode = (s: string) =>
  s
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n: string) => String.fromCodePoint(Number(n)))
    .replace(/&amp;/g, '&');

/** Junta os pedaços de texto (<t>) de um trecho de XML. */
const texto = (xml: string) => [...xml.matchAll(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g)].map((m) => decode(m[1]!)).join('');

export function readXlsx(bytes: Uint8Array): Sheet[] {
  const files = unzip(bytes);
  const read = (path: string) => {
    const f = files[path];
    if (!f) throw new Error(`Planilha sem ${path}`);
    return strFromU8(f);
  };

  const shared = files['xl/sharedStrings.xml']
    ? [...read('xl/sharedStrings.xml').matchAll(/<si>([\s\S]*?)<\/si>/g)].map((m) => texto(m[1]!))
    : [];

  // Nome de cada aba → arquivo, pelo workbook e pelos seus relacionamentos.
  const rels = new Map(
    [...read('xl/_rels/workbook.xml.rels').matchAll(/<Relationship\b[^>]*>/g)].map((m) => [
      /Id="([^"]+)"/.exec(m[0])?.[1],
      /Target="([^"]+)"/.exec(m[0])?.[1],
    ]),
  );
  const sheets = [...read('xl/workbook.xml').matchAll(/<sheet\b[^>]*>/g)].map((m) => ({
    name: decode(/name="([^"]+)"/.exec(m[0])?.[1] ?? ''),
    target: rels.get(/r:id="([^"]+)"/.exec(m[0])?.[1]) ?? '',
  }));

  return sheets.map(({ name, target }) => {
    const path = target.startsWith('/') ? target.slice(1) : `xl/${target}`;
    const rows = new Map<number, Row>();
    for (const r of read(path).matchAll(/<row\b[^>]*\br="(\d+)"[^>]*>([\s\S]*?)<\/row>/g)) {
      const row: Row = new Map();
      for (const c of r[2]!.matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
        const attrs = c[1]!;
        const ref = /r="([A-Z]+)\d+"/.exec(attrs)?.[1];
        const body = c[2] ?? '';
        if (!ref) continue;
        const type = /t="([^"]+)"/.exec(attrs)?.[1];
        const v = /<v>([\s\S]*?)<\/v>/.exec(body)?.[1];
        let value: string | undefined;
        if (type === 's' && v !== undefined) value = shared[Number(v)];
        else if (type === 'inlineStr') value = texto(body);
        else if (v !== undefined) value = decode(v);
        if (value !== undefined && value !== '') row.set(ref, value);
      }
      rows.set(Number(r[1]), row);
    }
    return { name, rows };
  });
}
