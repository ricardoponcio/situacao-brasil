import { RELEASES } from '../content/changelog.ts';
import { formatDate } from '../lib/format.ts';
import { BackLink, BulletList } from '../components/ui.tsx';
import { href } from '../lib/router.ts';

/** Changelog público: o que mudou no site, versão por versão. */
export function NovidadesPage() {
  const firstRetro = RELEASES.find((r) => r.retroactive);
  return (
    <>
      <BackLink href={href.home()}>Início</BackLink>
      <h1 className="page-title">Novidades</h1>
      <p className="stat-sub">
        O site está em construção e muda com frequência. Aqui fica o que mudou no que você lê e encontra no site, da versão mais nova para a mais antiga. Ajustes pequenos de aparência e correções por dentro não entram nesta lista, mas também mudam o número da versão no rodapé.
      </p>
      <ol className="releases">
        {RELEASES.map((r) => (
          <li key={r.version} className="release" id={`v${r.version}`}>
            <p className="release-meta">
              <span className="release-version">Versão {r.version}</span> · {formatDate(r.date)}
            </p>
            <h2>{r.title}</h2>
            <BulletList items={r.changes.map((c) => ({ key: c, content: c }))} />
          </li>
        ))}
      </ol>
      {firstRetro && (
        <p className="stat-sub">
          Até a versão {firstRetro.version}, as novidades foram escritas depois, a partir do histórico do projeto, quando esta
          página foi criada.
        </p>
      )}
    </>
  );
}
