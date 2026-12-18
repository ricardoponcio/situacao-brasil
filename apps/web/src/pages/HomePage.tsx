import { formatDate } from '../lib/format.ts';
import { href } from '../lib/router.ts';
import { homeBlocks, homeTopics } from '../controllers/assuntos.ts';
import { useDatasets } from '../hooks/useDatasets.ts';
import { BriefLine, HomeRow } from '../components/assuntos/Inicio.tsx';

/** O país em uma tela: um número por linha, em blocos. As frases de cada assunto abrem embaixo, para quem prefere ler. */
export function HomePage() {
  const datasets = useDatasets();
  const all = datasets.status === 'ok' ? datasets.data.map((i) => i.descriptor) : [];
  const blocks = homeBlocks(all);
  const { active, upcoming } = homeTopics(all);

  return (
    <>
      <section className="home-head">
        <div>
          <p className="hero-kicker">{formatDate(new Date().toISOString().slice(0, 10))}</p>
          <h1 className="home-title">
            O Brasil <em>em uma tela</em>
          </h1>
        </div>
        <p className="home-intro">
          Um número por assunto, com a tendência dos últimos anos e a comparação com um ano antes:{' '}
          <span className="good-word">verde</span> quando melhorou, <span className="bad-word">vermelho</span> quando
          piorou. Tudo vem de órgãos oficiais, como o IBGE e o Banco Central, e cada número pode ser conferido até a
          origem.
        </p>
      </section>
      {datasets.status === 'error' && <p className="status-error">Não foi possível carregar os dados.</p>}

      {blocks.map((b) => (
        <section key={b.title} className="home-block">
          <h2 className="home-block-title">{b.title}</h2>
          <div className="home-rows">
            {b.lines.map((l) => (
              <HomeRow key={l.key} line={l} />
            ))}
          </div>
        </section>
      ))}
      {upcoming.length > 0 && (
        <p className="upcoming">
          <span className="muted">Em breve:</span> {upcoming.map((t) => t.title).join(' · ')}
        </p>
      )}

      <details className="about home-brief">
        <summary>Prefere ler em frases? O resumo do país em texto</summary>
        <ul className="brief">
          {active.map(({ topic, lead }) => (
            <BriefLine key={topic.id} topic={topic} lead={lead} />
          ))}
        </ul>
      </details>

      <details className="about">
        <summary>Como este site organiza o retrato do país</summary>
        <p>
          Vamos agrupar os indicadores em três camadas, do mais básico ao mais avançado, seguindo a ideia do Índice de
          Progresso Social: <strong>necessidades básicas</strong> (comida, água, moradia, segurança),{' '}
          <strong>base para uma vida boa</strong> (saúde, escola, informação, meio ambiente) e{' '}
          <strong>oportunidades</strong> (direitos, inclusão, chance de crescer). Por enquanto, as camadas ainda estão
          sendo montadas.
        </p>
        <p>
          Não damos uma "nota única" para o Brasil: qualquer nota depende de escolher o que pesa mais, e isso é opinião.
          Preferimos mostrar os dados e explicar como ler cada um. A cor de cada variação diz só se aquele número
          melhorou ou piorou em um ano; muitas decisões levam anos para aparecer nos números. <a href={href.sources()}>Veja as fontes</a>.
        </p>
      </details>
    </>
  );
}
