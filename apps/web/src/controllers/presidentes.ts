/**
 * Quem governava em cada trecho do gráfico. Sem React: só datas.
 */
import { PRESIDENTES, type Presidente } from '../content/presidentes.ts';

/** Um governo recortado ao trecho que o gráfico mostra (epoch ms). */
export interface PeriodoGoverno {
  /** Início e fim dentro do gráfico */
  from: number;
  to: number;
  /** Nome curto, que vai no gráfico */
  label: string;
  /** Frase para leitores de tela e para o título do trecho */
  title: string;
  /** O governo começou dentro do gráfico (desenha a linha da troca) */
  startsInside: boolean;
}

const dia = (iso: string) => new Date(`${iso}T00:00:00`).getTime();
const dataBR = (iso: string) => iso.split('-').reverse().join('/');

function titulo(p: Presidente): string {
  const periodo = p.fim ? `de ${dataBR(p.inicio)} a ${dataBR(p.fim)}` : `desde ${dataBR(p.inicio)}`;
  return [`${p.nomeCompleto}, ${periodo}.`, p.nota].filter(Boolean).join(' ');
}

/** Os governos que cruzam o trecho [x0, x1], cortados nas bordas, do mais antigo ao mais recente. */
export function governosNoPeriodo(x0: number, x1: number, lista: Presidente[] = PRESIDENTES): PeriodoGoverno[] {
  if (!(x1 > x0)) return [];
  return lista.flatMap((p) => {
    const ini = dia(p.inicio);
    const fim = p.fim ? dia(p.fim) : Infinity;
    if (fim <= x0 || ini >= x1) return [];
    return [{ from: Math.max(ini, x0), to: Math.min(fim, x1), label: p.nome, title: titulo(p), startsInside: ini > x0 }];
  });
}
