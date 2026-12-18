import { useMemo, useState } from 'react';
import type { DatasetDescriptor, Observation } from '@sb/core';
import { LineChart, type ChartPoint, type ReferenceBand, type ReferenceLine } from '../charts/LineChart.tsx';
import { Segmented } from '../ui.tsx';
import { ESTADOS, REGIOES, territoryKey, type TerritoryOption } from '../../lib/territories.ts';
import { DEFAULT_RANGE, MAX_COMPARE, addPicked, applyRange, type Picked } from '../../controllers/series.ts';
import { optionOf, type RankingOptions } from '../../controllers/ranking.ts';
import { useComparedSeries, useLevelSnapshot } from '../../hooks/useSeries.ts';
import { BRASIL_COLOR, CompareChips, ComparePicker, SLOT_COLORS, type TerritoryGroup } from './Comparacao.tsx';
import { Ranking } from './Ranking.tsx';
import { governosNoPeriodo } from '../../controllers/presidentes.ts';
import { FONTE_PRESIDENTES } from '../../content/presidentes.ts';

/** Opções do gráfico que o descriptor pode trazer (`view.options`). */
export interface ChartOptions {
  referenceLines?: ReferenceLine[];
  referenceBand?: ReferenceBand;
  ranking?: RankingOptions;
}

/** Territórios que dá para pôr no gráfico: listas fixas (regiões, estados) ou o que a fonte tem no período (países). */
function useCompareGroups(d: DatasetDescriptor, last: Observation): TerritoryGroup[] {
  const levels = d.territories?.levels ?? [];
  const id = d.territories?.datasetId ?? d.id;
  const paises = useLevelSnapshot(id, levels.includes('pais') ? 'pais' : undefined, last.period.start);
  const grupos = useLevelSnapshot(id, levels.includes('grupo') ? 'grupo' : undefined, last.period.start);
  const fromData = (state: typeof paises) =>
    state.status === 'ok'
      ? state.data
          .flatMap((r) => (r.kind === 'observation' && r.territory.code !== '1' ? [optionOf(r)] : []))
          .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))
      : [];
  return [
    ...(levels.includes('regiao') ? [{ label: 'Regiões', items: REGIOES }] : []),
    ...(levels.includes('uf') ? [{ label: 'Estados', items: ESTADOS }] : []),
    ...(levels.includes('grupo') ? [{ label: 'Grupos de países', items: fromData(grupos) }] : []),
    ...(levels.includes('pais') ? [{ label: 'Países', items: fromData(paises) }] : []),
  ].filter((g) => g.items.length > 0);
}

/** Gráfico da página do dado: escolha do período e comparação com regiões e estados. */
export function ChartExplorer({ descriptor, national, latest }: { descriptor: DatasetDescriptor; national: ChartPoint[]; latest: Observation }) {
  const opts = descriptor.view.options as ChartOptions;
  const terr = descriptor.territories;
  // Série anual ou bienal: o histórico inteiro é a história (o IDH desde 1990). Sem "Tudo", vale o maior período disponível.
  const longa = descriptor.frequency === 'anual' || descriptor.frequency === 'bienal';
  const [rangeId, setRangeId] = useState(longa ? 'tudo' : DEFAULT_RANGE);
  const [picked, setPicked] = useState<Picked[]>([]);
  const [showGov, setShowGov] = useState(true);
  const { series, state, loaded } = useComparedSeries(descriptor, national, picked, { brasil: BRASIL_COLOR, slots: SLOT_COLORS });
  const { ranges, range, shown, first, last } = applyRange(series, rangeId);

  const periods = useMemo(() => {
    const xs = shown.flatMap((s) => s.points.map((p) => p.x));
    return xs.length > 0 ? governosNoPeriodo(Math.min(...xs), Math.max(...xs)) : [];
  }, [shown]);

  const groups = useCompareGroups(descriptor, latest);
  const pick = (t: TerritoryOption) => setPicked(addPicked(picked, t));
  // Escolhido, mas a linha ainda não chegou: a ficha e o ranking dizem "carregando", e o gráfico avisa.
  const pending = picked.filter((p) => !loaded.has(territoryKey(p.t)));
  const pendingKeys = new Set(state.status === 'error' ? [] : pending.map((p) => territoryKey(p.t)));
  const placeholder = terr?.levels.includes('pais') ? 'Comparar com outro país…' : 'Comparar com um estado ou região…';

  return (
    <>
      {(ranges.length > 1 || groups.length > 0 || periods.length > 0) && (
        <div className="chart-controls">
          {ranges.length > 1 && (
            <Segmented label="Período do gráfico" options={ranges} value={range?.id} onChange={setRangeId} />
          )}
          {groups.length > 0 && <ComparePicker groups={groups} picked={picked} onPick={pick} placeholder={placeholder} />}
          {periods.length > 0 && (
            <label className="gov-toggle">
              <input type="checkbox" checked={showGov} onChange={(e) => setShowGov(e.target.checked)} />
              Mostrar presidentes
            </label>
          )}
        </div>
      )}
      {picked.length > 0 && <CompareChips picked={picked} pending={pendingKeys} onRemove={(p) => setPicked(picked.filter((x) => x !== p))} />}
      {picked.length > 0 && terr?.note && <p className="stat-sub chart-note">{terr.note}</p>}
      {state.status === 'error' && <p className="muted">Não foi possível carregar a comparação: {state.error.message}</p>}
      <p className="stat-sub chart-note chart-status" aria-live="polite">
        {pendingKeys.size > 0 ? `Carregando ${pending.map((p) => p.t.name).join(', ')}…` : ''}
      </p>
      <div>
        <LineChart
          series={shown}
          unit={descriptor.unit}
          decimals={descriptor.decimals}
          height={280}
          referenceLines={opts.referenceLines}
          referenceBand={opts.referenceBand}
          periods={showGov ? periods : []}
          ariaLabel={`${descriptor.title}: ${shown.map((s) => s.label).join(', ')}, de ${first?.label} a ${last?.label}`}
        />
      </div>
      {showGov && periods.length > 0 && (
        <p className="stat-sub chart-note gov-note">
          As faixas mostram quem era o presidente em cada período (
          <a href={FONTE_PRESIDENTES.url} target="_blank" rel="noreferrer">
            {FONTE_PRESIDENTES.nome}
          </a>
          ). O presidente não decide tudo sozinho: o Congresso, os estados, a economia do mundo e decisões de governos
          anteriores também pesam, e muitos números só mudam anos depois de uma decisão.
        </p>
      )}
      {opts.ranking && (
        <Ranking
          descriptor={descriptor}
          ranking={opts.ranking}
          national={latest}
          pickedKeys={new Set(picked.map((p) => territoryKey(p.t)))}
          pendingKeys={pendingKeys}
          canPick={picked.length < MAX_COMPARE}
          onPick={pick}
        />
      )}
    </>
  );
}
