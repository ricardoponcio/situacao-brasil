/** Topo da página do assunto: um cartão pequeno por indicador e o menu dos grupos, que fica preso no alto. */
import type { DatasetDescriptor } from '@sb/core';
import type { Topic } from '../../config/topics.ts';
import { groupAnchor, shortName } from '../../controllers/assuntos.ts';
import { useSummaryData } from '../../hooks/useSummary.ts';
import { Sparkline } from '../charts/Sparkline.tsx';
import { YearChip } from '../series/Destaque.tsx';

/** O endereço do site usa o "#" (#/assunto/...): ir até um trecho da página é por rolagem, não por âncora. */
export const scrollToId = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

function Mini({ topic, d }: { topic: Topic; d: DatasetDescriptor }) {
  const s = useSummaryData(d);
  return (
    <button type="button" className="mini" onClick={() => scrollToId(`ind-${d.id}`)}>
      <span className="mini-name">{shortName(topic, d)}</span>
      <span className="mini-value">{s?.value ?? '…'}</span>
      {s?.trend && <Sparkline values={s.trend} width={120} height={26} label={`Tendência de ${d.title}`} />}
      {s?.year && <YearChip year={s.year} />}
    </button>
  );
}

export function TopicSummary({ topic, list }: { topic: Topic; list: DatasetDescriptor[] }) {
  if (list.length < 2) return null;
  return (
    <nav className="topic-summary" aria-label="Resumo do assunto">
      {list.map((d) => (
        <Mini key={d.id} topic={topic} d={d} />
      ))}
    </nav>
  );
}

export function GroupNav({ titles }: { titles: string[] }) {
  if (titles.length < 2) return null;
  return (
    <nav className="group-nav" aria-label="Partes do assunto">
      {titles.map((t) => (
        <button key={t} type="button" onClick={() => scrollToId(groupAnchor(t))}>
          {t}
        </button>
      ))}
    </nav>
  );
}
