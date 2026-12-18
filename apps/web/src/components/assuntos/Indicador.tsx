import { useState } from 'react';
import type { DatasetDescriptor } from '@sb/core';
import type { Topic } from '../../config/topics.ts';
import { groupAnchor, type TopicLayout, type TopicSection } from '../../controllers/assuntos.ts';
import { GroupChart } from './Juntos.tsx';
import { href } from '../../lib/router.ts';
import { DatasetView } from '../../views/registry.tsx';
import { DatasetSummary } from '../summary.tsx';
import { ReadWith } from '../ReadWith.tsx';
import { Explain, Segmented } from '../ui.tsx';

/** Nível 3: um indicador dentro do assunto. Frase → gráfico → explicação → link para auditar. */
export function Indicator({ d }: { d: DatasetDescriptor }) {
  return (
    <section className="indicator" id={`ind-${d.id}`}>
      <h2>{d.title}</h2>
      <DatasetSummary d={d} />
      <ReadWith d={d} inPage />
      <div className="indicator-body">
        <DatasetView descriptor={d} mode="full" />
      </div>
      <Explain explanation={d.explanation} />
      <a className="indicator-more" href={href.dataset(d.id)}>
        Detalhes, cuidados ao ler e auditoria →
      </a>
    </section>
  );
}

/**
 * Um grupo do assunto: um gráfico só com todas as linhas (`juntos`, com o botão para ver um por vez, que traz a
 * comparação com estados), dois gráficos lado a lado (`lado-a-lado`) ou um embaixo do outro.
 */
function GroupSection({ topic, g, titled }: { topic: Topic; g: TopicSection; titled: boolean }) {
  const together = g.mode === 'juntos' && g.list.length > 1;
  const [separate, setSeparate] = useState(false);
  const side = g.mode === 'lado-a-lado' && g.list.length > 1;
  return (
    <section className="topic-group" id={groupAnchor(g.title)}>
      {titled && <h2 className="topic-group-title">{g.title}</h2>}
      {together && (
        <Segmented
          className="group-mode"
          label="Como mostrar"
          options={[
            { id: 'juntos', label: 'Tudo no mesmo gráfico' },
            { id: 'separados', label: 'Um por vez' },
          ]}
          value={separate ? 'separados' : 'juntos'}
          onChange={(v) => setSeparate(v === 'separados')}
        />
      )}
      {together && !separate ? (
        <GroupChart topic={topic} list={g.list} title={g.title} />
      ) : (
        <div className={side ? 'side-by-side' : undefined}>
          {g.list.map((d) => (
            <Indicator key={d.id} d={d} />
          ))}
        </div>
      )}
    </section>
  );
}

/** Os indicadores do assunto, organizados como o controller decidiu (abas, grupos ou lista). */
export function TopicIndicators({ topic, layout, onChoose }: { topic: Topic; layout: TopicLayout; onChoose: (datasetId: string) => void }) {
  switch (layout.kind) {
    case 'vazio':
      return <p className="muted">Ainda não há dados sobre este assunto. Em construção.</p>;
    case 'abas':
      return (
        <>
          <Segmented
            className="topic-tabs"
            label="O que mostrar"
            options={layout.tabs.map((t) => ({ id: t.d.id, label: t.label }))}
            value={layout.current.id}
            onChange={onChoose}
          />
          <Indicator key={layout.current.id} d={layout.current} />
        </>
      );
    case 'grupos':
      return (
        <>
          {layout.sections.map((g) => (
            <GroupSection key={g.title} topic={topic} g={g} titled={layout.titled} />
          ))}
        </>
      );
    case 'lista':
      return (
        <>
          {layout.list.map((d) => (
            <Indicator key={d.id} d={d} />
          ))}
        </>
      );
  }
}
