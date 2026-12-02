/** Ranking num acordeão: só busca quando é aberto. Brasil no meio, 5 acima e 5 abaixo, e "mostrar mais" em cada direção. */
import { useState } from 'react';
import type { DatasetDescriptor, Observation } from '@sb/core';
import { formatNumber } from '../../lib/format.ts';
import { territoryKey, type TerritoryOption } from '../../lib/territories.ts';
import { RANK_START, RANK_STEP, countLabel, rankRows, rankWindow, type RankingOptions } from '../../controllers/ranking.ts';
import { useLevelSnapshot } from '../../hooks/useSeries.ts';
import { Async, LazyDetails } from '../ui.tsx';

interface Props {
  descriptor: DatasetDescriptor;
  ranking: RankingOptions;
  national: Observation;
  /** Territórios que já estão no gráfico (o botão vira "no gráfico"). */
  pickedKeys: Set<string>;
  /** Escolhidos que ainda estão carregando (o gráfico não tem a linha). */
  pendingKeys: Set<string>;
  canPick: boolean;
  onPick: (t: TerritoryOption) => void;
}

export function Ranking(props: Props) {
  return (
    <LazyDetails title={`${props.ranking.title} (${props.national.period.label})`} intro={props.ranking.intro}>
      {() => <RankingBody {...props} />}
    </LazyDetails>
  );
}

function RankingBody({ descriptor: d, ranking, national, pickedKeys, pendingKeys, canPick, onPick }: Props) {
  const state = useLevelSnapshot(d.id, ranking.level, national.period.start);
  const [above, setAbove] = useState(RANK_START);
  const [below, setBelow] = useState(RANK_START);

  return (
    <Async state={state}>
      {(records) => {
        const all = rankRows(records, ranking.level, national, d.polarity);
        const total = all.filter((r) => r.position !== null).length;
        const win = rankWindow(all, above, below);
        return (
          <div className="ranking">
            {win.hiddenAbove > 0 && (
              <button type="button" className="ranking-more" onClick={() => setAbove(above + RANK_STEP)}>
                ↑ Mais {Math.min(RANK_STEP, win.hiddenAbove)} acima (faltam {win.hiddenAbove})
              </button>
            )}
            <ol className="ranking-list">
              {win.rows.map((r) => {
                const key = territoryKey(r.t);
                const inChart = pickedKeys.has(key);
                return (
                  <li key={key} className={r.anchor ? 'ranking-row anchor' : 'ranking-row'}>
                    <span className="ranking-pos">{r.position === null ? '' : `${r.position}º`}</span>
                    <span className="ranking-name">{r.t.name}</span>
                    <span className="ranking-value">{formatNumber(r.value, d.decimals)}</span>
                    {!r.anchor &&
                      (pendingKeys.has(key) ? (
                        <span className="ranking-pick muted">
                          …<span className="ranking-pick-word"> carregando</span>
                        </span>
                      ) : inChart ? (
                        <span className="ranking-pick muted" title="Já está no gráfico">
                          ✓<span className="ranking-pick-word"> no gráfico</span>
                        </span>
                      ) : (
                        <button
                          type="button"
                          className="ranking-pick"
                          disabled={!canPick}
                          onClick={() => onPick(r.t)}
                          aria-label={`Comparar ${r.t.name} no gráfico`}
                          title={canPick ? undefined : 'O gráfico já tem o máximo de linhas'}
                        >
                          +<span className="ranking-pick-word"> comparar</span>
                        </button>
                      ))}
                  </li>
                );
              })}
            </ol>
            {win.hiddenBelow > 0 && (
              <button type="button" className="ranking-more" onClick={() => setBelow(below + RANK_STEP)}>
                ↓ Mais {Math.min(RANK_STEP, win.hiddenBelow)} abaixo (faltam {win.hiddenBelow})
              </button>
            )}
            <p className="stat-sub">
              {countLabel(total, ranking.level)} com nota em {national.period.label}.
            </p>
          </div>
        );
      }}
    </Async>
  );
}
