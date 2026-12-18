import { useEffect, useState } from 'react';
import { href } from '../lib/router.ts';
import { TOPICS } from '../config/topics.ts';
import { summaryList, topicLayout } from '../controllers/assuntos.ts';
import { useDatasets } from '../hooks/useDatasets.ts';
import { FONTE_PRESIDENTES } from '../content/presidentes.ts';
import { Async, BackLink } from '../components/ui.tsx';
import { ModuleAccordion } from '../components/assuntos/Modulos.tsx';
import { TopicIndicators } from '../components/assuntos/Indicador.tsx';
import { GroupNav, TopicSummary } from '../components/assuntos/Resumo.tsx';

export function TopicPage({ id, tab }: { id: string; tab?: string }) {
  const topic = TOPICS.find((t) => t.id === id);
  const state = useDatasets();
  const [chosen, setChosen] = useState(tab);
  useEffect(() => setChosen(tab), [id, tab]);
  // Vindo do início com um indicador escolhido (ex.: a linha "Desigualdade"), a página desce até ele.
  const ready = state.status === 'ok';
  useEffect(() => {
    if (!ready || !tab || topic?.tabs) return;
    const t = setTimeout(() => document.getElementById(`ind-${tab}`)?.scrollIntoView({ block: 'start' }), 300);
    return () => clearTimeout(t);
  }, [ready, tab, topic]);
  if (!topic) return <p>Assunto não encontrado. <a href={href.home()}>Voltar ao início</a></p>;

  const choose = (datasetId: string) => {
    setChosen(datasetId);
    // Guarda a escolha no endereço (dá para compartilhar) sem disparar a troca de página, que rola para o topo.
    history.replaceState(null, '', href.topic(topic.id, datasetId));
  };

  return (
    <div className="topic-page">
      <BackLink href={href.home()}>Início</BackLink>
      <p className="hero-kicker">{topic.title}</p>
      <h1 className="page-title">{topic.question}</h1>
      {topic.intro && <p className="lede">{topic.intro}</p>}
      {topic.modules?.map((m) => <ModuleAccordion key={m} m={m} />)}
      <Async state={state}>
        {(items) => {
          const layout = topicLayout(
            topic,
            items.map((i) => i.descriptor),
            chosen,
          );
          const hasCharts = summaryList(layout).length > 0;
          return (
            <>
              <TopicSummary topic={topic} list={summaryList(layout)} />
              {layout.kind === 'grupos' && layout.titled && <GroupNav titles={layout.sections.map((g) => g.title)} />}
              <TopicIndicators topic={topic} layout={layout} onChoose={choose} />
              {hasCharts && (
                <p className="topic-note">
                  Nos gráficos, as faixas mostram quem era o presidente em cada período (
                  <a href={FONTE_PRESIDENTES.url} target="_blank" rel="noreferrer">
                    {FONTE_PRESIDENTES.nome}
                  </a>
                  ). O presidente não decide tudo sozinho: o Congresso, os estados, a economia do mundo e decisões de
                  governos anteriores também pesam, e muitos números só mudam anos depois de uma decisão. Onde a linha
                  aparece tracejada, não houve pesquisa naquele período.
                </p>
              )}
            </>
          );
        }}
      </Async>
    </div>
  );
}
