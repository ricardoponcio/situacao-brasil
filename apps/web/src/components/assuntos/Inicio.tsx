/** Peças da página inicial: a linha de cada assunto (número, tendência e variação) e a frase de cada assunto. */
import type { DatasetDescriptor } from '@sb/core';
import type { Topic } from '../../config/topics.ts';
import type { HomeLine } from '../../controllers/assuntos.ts';
import { href } from '../../lib/router.ts';
import { useCompanions } from '../../hooks/useDatasets.ts';
import { useSummaryData } from '../../hooks/useSummary.ts';
import { Sparkline } from '../charts/Sparkline.tsx';
import { YearChip } from '../series/Destaque.tsx';

/**
 * Uma frase por assunto (o resumo em texto, que abre embaixo da lista). O primeiro "leia junto" entra na mesma
 * frase: o número nunca aparece sozinho. Usa a versão da frase sem o ano (`summary.brief`), quando existe.
 */
export function BriefLine({ topic, lead }: { topic: Topic; lead: DatasetDescriptor }) {
  const s = useSummaryData(lead);
  const pair = useSummaryData(useCompanions(lead)[0]);
  if (!s) return null;
  const [main, firstContext] = s.sentences;
  const pairSentence = pair ? (pair.brief ?? pair.sentences[0]) : undefined;
  return (
    <li>
      <span className="brief-topic">{topic.title}.</span> {s.brief ?? main} {firstContext} {pairSentence}{' '}
      <a href={href.topic(topic.id)} className="brief-more">
        Saber mais
      </a>
    </li>
  );
}

/** Uma linha da lista: assunto e pergunta, o número de hoje, o que ele diz, a tendência e a variação em um ano. */
export function HomeRow({ line }: { line: HomeLine }) {
  const s = useSummaryData(line.d);
  return (
    <a className="home-row" href={href.topic(line.topic.id, line.d.id)}>
      <span className="home-row-name">
        <strong>{line.label}</strong>
        <span>{line.question}</span>
      </span>
      {s ? (
        <>
          <span className="home-row-value">{s.value}</span>
          <span className="home-row-caption">{s.caption}</span>
          <span className="home-row-trend">
            {s.trend && <Sparkline values={s.trend} width={130} height={34} label={`Tendência de ${line.d.title}`} />}
          </span>
          <span className="home-row-change">
            {s.year ? <YearChip year={s.year} /> : line.d.kind === 'event' ? <span className="delta delta-sm">ver as votações</span> : null}
          </span>
        </>
      ) : (
        <span className="home-row-caption muted">Carregando…</span>
      )}
      <span className="home-row-go" aria-hidden>
        →
      </span>
    </a>
  );
}
