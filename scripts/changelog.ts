/**
 * Confere o changelog público (apps/web/src/content/changelog.ts).
 *
 *   node --import tsx scripts/changelog.ts            consistência (roda no typecheck e no build do servidor)
 *   node --import tsx scripts/changelog.ts --staged   + regra do commit (roda no .githooks/pre-commit)
 *
 * Consistência: versões x.y.z sem repetir e em ordem decrescente, datas AAAA-MM-DD em ordem, texto preenchido e
 * a versão do package.json da raiz igual à do topo.
 * Regra do commit: se o commit muda código (apps/, packages/, scripts/, Dockerfile...), ele precisa trazer uma
 * versão nova no topo do changelog. Ficam de fora só documentação (docs/, *.md) e os resumos das propostas
 * (apps/ingest/dados/), que são dados e não mudança no site.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { RELEASES } from '../apps/web/src/content/changelog.ts';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CHANGELOG = 'apps/web/src/content/changelog.ts';
const errors: string[] = [];

const parse = (v: string) => v.split('.').map(Number);
const cmp = (a: string, b: string) => {
  const [x, y] = [parse(a), parse(b)];
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i]! - y[i]!;
  return 0;
};

RELEASES.forEach((r, i) => {
  if (!/^\d+\.\d+\.\d+$/.test(r.version)) errors.push(`versão inválida: "${r.version}" (use x.y.z)`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(r.date) || Number.isNaN(Date.parse(r.date))) errors.push(`${r.version}: data inválida "${r.date}"`);
  if (!r.title.trim() || !r.changes.length || r.changes.some((c) => !c.trim())) errors.push(`${r.version}: falta título ou mudanças`);
  const next = RELEASES[i + 1];
  if (next && cmp(r.version, next.version) <= 0) errors.push(`${r.version} deveria ser maior que ${next.version} (a mais nova fica no topo)`);
  if (next && r.date < next.date) errors.push(`${r.version} (${r.date}) tem data anterior à de ${next.version} (${next.date})`);
});

const top = RELEASES[0];
const pkg = JSON.parse(readFileSync(path.join(ROOT, 'package.json'), 'utf8')) as { version: string };
if (top && pkg.version !== top.version) errors.push(`package.json está em ${pkg.version}, mas o changelog está em ${top.version}: deixe iguais`);

if (process.argv.includes('--staged')) {
  const git = (...args: string[]) => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  const staged = git('diff', '--cached', '--name-only', '--diff-filter=ACMRD').split('\n').filter(Boolean);
  const exempt = (f: string) => f.startsWith('docs/') || f.startsWith('apps/ingest/dados/') || f.endsWith('.md');
  const code = staged.filter((f) => !exempt(f));
  if (code.length) {
    let before: string | undefined;
    try {
      before = /version: '([\d.]+)'/.exec(git('show', `HEAD:${CHANGELOG}`))?.[1];
    } catch {
      before = undefined; // changelog ainda não existia
    }
    if (!staged.includes(CHANGELOG) || (before && top && cmp(top.version, before) <= 0)) {
      errors.push(
        [
          `Este commit muda código e não traz versão nova no changelog (hoje: ${before ?? 'nenhuma'}).`,
          `  Arquivos: ${code.slice(0, 6).join(', ')}${code.length > 6 ? ', ...' : ''}`,
          `  Acrescente uma versão no topo de ${CHANGELOG}, em linguagem simples, e a mesma versão no package.json.`,
        ].join('\n'),
      );
    }
    if (!staged.includes('package.json') && before && top && top.version !== before) {
      errors.push('A versão mudou no changelog: o package.json da raiz precisa ir no mesmo commit.');
    }
  }
}

if (errors.length) {
  console.error(`\nChangelog: ${errors.length} problema(s)\n- ${errors.join('\n- ')}\n`);
  process.exit(1);
}
console.log(`Changelog ok (versão ${top?.version}).`);
