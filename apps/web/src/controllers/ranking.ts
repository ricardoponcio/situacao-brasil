/**
 * Ranking de territórios num período (países no IDH da ONU, estados no IDHM), com o Brasil em destaque
 * e uma janela que cresce para cima e para baixo. Sem React: só dados.
 */
import type { DatasetDescriptor, Observation, SbRecord, TerritoryLevel } from '@sb/core';
import { ESTADOS, REGIOES, type TerritoryOption } from '../lib/territories.ts';

/** Configuração do ranking que o descriptor pode trazer em `view.options.ranking`. */
export interface RankingOptions {
  level: TerritoryLevel;
  title: string;
  intro?: string;
}

export interface RankRow {
  t: TerritoryOption;
  value: number;
  /** Posição (1 = maior nota). null = linha de referência fora da lista (o Brasil entre os estados). */
  position: number | null;
  /** É o Brasil. */
  anchor: boolean;
}

const BRASIL = '1';

/** Nome de um território: o que veio no registro, ou a lista do IBGE (regiões e estados). */
export function optionOf(o: Observation): TerritoryOption {
  const { level, code, name } = o.territory;
  const known = [...REGIOES, ...ESTADOS].find((t) => t.level === level && t.code === code);
  if (known) return known;
  const label = name ?? code;
  return { level, code, name: label, short: label };
}

/**
 * Linhas ordenadas da melhor para a pior nota (pela polaridade). A posição publicada pela origem
 * (`dimensions.posicao`) vale quando existe; senão, empate divide a posição (1, 2, 2, 4).
 * Se o Brasil não é do nível ranqueado (estados), entra como linha de referência, sem posição.
 */
export function rankRows(records: SbRecord[], level: TerritoryLevel, national: Observation | undefined, polarity: DatasetDescriptor['polarity']): RankRow[] {
  const desc = polarity !== 'menor-melhor';
  const rows = records
    .filter((r): r is Observation => r.kind === 'observation' && r.territory.level === level && r.value !== null)
    .sort((a, b) => (desc ? b.value! - a.value! : a.value! - b.value!) || optionOf(a).name.localeCompare(optionOf(b).name, 'pt-BR'));

  const out: RankRow[] = [];
  rows.forEach((r, i) => {
    const official = Number(r.dimensions.posicao);
    const prev = out[out.length - 1];
    const position = Number.isInteger(official) && official > 0 ? official : prev && prev.value === r.value ? prev.position : i + 1;
    out.push({ t: optionOf(r), value: r.value!, position, anchor: level === 'pais' && r.territory.code === BRASIL });
  });
  // Com posição oficial, a ordem segue a posição (a ONU ordena pelo valor sem arredondar).
  if (out.some((r) => r.position !== null)) out.sort((a, b) => (a.position ?? Infinity) - (b.position ?? Infinity));

  if (!out.some((r) => r.anchor) && national?.value != null) {
    const v = national.value;
    const at = out.findIndex((r) => (desc ? r.value < v : r.value > v));
    out.splice(at < 0 ? out.length : at, 0, {
      t: { level: 'pais', code: BRASIL, name: 'Brasil (média do país)', short: 'Brasil' },
      value: v,
      position: null,
      anchor: true,
    });
  }
  return out;
}

export interface RankWindow {
  rows: RankRow[];
  /** Quantas linhas ainda escondidas acima e abaixo. */
  hiddenAbove: number;
  hiddenBelow: number;
}

/** Brasil com `above` linhas acima e `below` abaixo. Sem Brasil na lista, mostra o topo. */
export function rankWindow(rows: RankRow[], above: number, below: number): RankWindow {
  const i = Math.max(0, rows.findIndex((r) => r.anchor));
  const from = Math.max(0, i - above);
  const to = Math.min(rows.length, i + below + 1);
  return { rows: rows.slice(from, to), hiddenAbove: from, hiddenBelow: rows.length - to };
}

/** "193 países", "27 estados". */
export function countLabel(n: number, level: TerritoryLevel): string {
  const nouns: Partial<Record<TerritoryLevel, [string, string]>> = {
    pais: ['país', 'países'],
    uf: ['estado', 'estados'],
    regiao: ['região', 'regiões'],
    municipio: ['município', 'municípios'],
  };
  const [one, many] = nouns[level] ?? ['lugar', 'lugares'];
  return `${n.toLocaleString('pt-BR')} ${n === 1 ? one : many}`;
}

/** Quantas linhas cada clique em "mostrar mais" acrescenta. */
export const RANK_STEP = 10;
export const RANK_START = 5;
