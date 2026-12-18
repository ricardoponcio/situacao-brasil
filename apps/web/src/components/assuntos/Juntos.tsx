/** Gráfico conjunto de um grupo: uma linha por indicador (mesma unidade), com o resumo de cada um embaixo. */
import { useMemo, useState } from 'react';
import type { DatasetDescriptor } from '@sb/core';
import type { Topic } from '../../config/topics.ts';
import { shortName } from '../../controllers/assuntos.ts';
import { DEFAULT_RANGE, applyRange } from '../../controllers/series.ts';
import { governosNoPeriodo } from '../../controllers/presidentes.ts';
import { useGroupSeries } from '../../hooks/useSeries.ts';
import { useSummaryData } from '../../hooks/useSummary.ts';
import { href } from '../../lib/router.ts';
import { LineChart } from '../charts/LineChart.tsx';
import { BRASIL_COLOR, SLOT_COLORS } from '../series/Comparacao.tsx';
import { YearChip } from '../series/Destaque.tsx';
import { Segmented } from '../ui.tsx';

const COLORS = [BRASIL_COLOR, ...SLOT_COLORS];

function GroupItem({ topic, d, color }: { topic: Topic; d: DatasetDescriptor; color: string }) {
  const s = useSummaryData(d);
  return (
    <li className="together-item" id={`ind-${d.id}`}>
      <span className="together-name">
        <span className="line-key" style={{ background: color }} aria-hidden />
        <strong>{shortName(topic, d)}</strong>
        {s?.value && <span className="together-value">{s.value}</span>}
        {s?.year && <YearChip year={s.year} />}
      </span>
      {s && <span className="together-text">{s.sentences[0]}</span>}
      <a className="together-more" href={href.dataset(d.id)}>
        Detalhes, cuidados ao ler e auditoria →
      </a>
    </li>
  );
}

export function GroupChart({ topic, list, title }: { topic: Topic; list: DatasetDescriptor[]; title: string }) {
  const names = list.map((d) => shortName(topic, d));
  const state = useGroupSeries(list, names, COLORS);
  const first = list[0]!;
  const longa = first.frequency === 'anual' || first.frequency === 'bienal';
  const [rangeId, setRangeId] = useState(longa ? 'tudo' : DEFAULT_RANGE);
  const [showGov, setShowGov] = useState(true);
  const series = state.status === 'ok' ? state.data.filter((s) => s.points.some((p) => p.y !== null)) : [];
  const cut = series.length ? applyRange(series, rangeId) : null;
  const periods = useMemo(() => {
    const xs = cut?.shown.flatMap((s) => s.points.map((p) => p.x)) ?? [];
    return xs.length ? governosNoPeriodo(Math.min(...xs), Math.max(...xs)) : [];
  }, [cut?.shown]);

  return (
    <div className="indicator-body together">
      {state.status === 'error' && <p className="muted">Não foi possível carregar o gráfico: {state.error.message}</p>}
      {state.status === 'loading' && <p className="muted">Carregando…</p>}
      {cut && (
        <>
          <div className="chart-controls">
            {cut.ranges.length > 1 && <Segmented label="Período do gráfico" options={cut.ranges} value={cut.range?.id} onChange={setRangeId} />}
            {periods.length > 0 && (
              <label className="gov-toggle">
                <input type="checkbox" checked={showGov} onChange={(e) => setShowGov(e.target.checked)} />
                Mostrar presidentes
              </label>
            )}
          </div>
          <LineChart
            series={cut.shown}
            unit={first.unit}
            decimals={Math.max(...list.map((d) => d.decimals))}
            height={300}
            periods={showGov ? periods : []}
            ariaLabel={`${title}: ${names.join(', ')}, de ${cut.first?.label} a ${cut.last?.label}`}
          />
        </>
      )}
      <ul className="together-list">
        {list.map((d, i) => (
          <GroupItem key={d.id} topic={topic} d={d} color={COLORS[i % COLORS.length]!} />
        ))}
      </ul>
    </div>
  );
}
