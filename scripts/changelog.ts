/**
 * Confere versão e changelog público (apps/web/src/content/changelog.ts).
 *
 *   node --import tsx scripts/changelog.ts            consistência (roda no typecheck e no build do servidor)
 *   node --import tsx scripts/changelog.ts --staged   + regra do commit (roda no .githooks/pre-commit)
 *
 * Consistência: entradas do changelog só em versões x.y.0, sem repetir, em ordem decrescente, com datas em ordem
 * e texto preenchido; a entrada do topo é a minor atual do package.json da raiz (mesmo x.y).
 * Regra do commit: commit que muda código (apps/, packages/, scripts/, Dockerfile, compose...) sobe a versão do
 * package.json. Se sobe a minor (ou a major), traz a entrada nova no topo do changelog; se sobe só o patch, não
 * mexe no changelog. Ficam de fora só documentação (docs/, *.md) e os resumos das propostas (apps/ingest/dados/).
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
const minorOf = (v: string) => parse(v).slice(0, 2).join('.');

RELEASES.forEach((r, i) => {
  if (!/^\d+\.\d+\.0$/.test(r.version)) errors.push(`changelog: "${r.version}" não é versão minor (x.y.0). Patch não entra no changelog`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(r.date) || Number.isNaN(Date.parse(r.date))) errors.push(`${r.version}: data inválida "${r.date}"`);
  if (!r.title.trim() || !r.changes.length || r.changes.some((c) => !c.trim())) errors.push(`${r.version}: falta título ou mudanças`);
  const next = RELEASES[i + 1];
  if (next && cmp(r.version, next.version) <= 0) errors.push(`${r.version} deveria ser maior que ${next.version} (a mais nova fica no topo)`);
  if (next && r.date < next.date) errors.push(`${r.version} (${r.date}) tem data anterior à de ${next.version} (${next.date})`);
});

const pkgVersion = (text: string) => (JSON.parse(text) as { version: string }).version;
const version = pkgVersion(readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
const top = RELEASES[0];
if (!/^\d+\.\d+\.\d+$/.test(version)) errors.push(`package.json: versão inválida "${version}"`);
else if (top && minorOf(version) !== minorOf(top.version)) {
  errors.push(`package.json está em ${version}, mas a última minor no changelog é ${top.version}: a minor ${minorOf(version)}.0 precisa de entrada no changelog`);
}

if (process.argv.includes('--staged')) {
  const git = (...args: string[]) => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  const staged = git('diff', '--cached', '--name-only', '--diff-filter=ACMRD').split('\n').filter(Boolean);
  const exempt = (f: string) => f.startsWith('docs/') || f.startsWith('apps/ingest/dados/') || f.endsWith('.md');
  const code = staged.filter((f) => !exempt(f));
  let before: string | undefined;
  try {
    before = pkgVersion(git('show', 'HEAD:package.json'));
  } catch {
    before = undefined;
  }
  if (code.length && before && cmp(version, before) <= 0) {
    errors.push(
      [
        `Este commit muda código e não sobe a versão (package.json continua em ${before}).`,
        `  Arquivos: ${code.slice(0, 6).join(', ')}${code.length > 6 ? ', ...' : ''}`,
        `  Muda o que a pessoa lê no site? Suba a minor (${parse(before)[0]}.${parse(before)[1]! + 1}.0) e escreva a entrada no topo de ${CHANGELOG}.`,
        `  Ajuste de visual, configuração ou correção por dentro? Suba só o patch (${minorOf(before)}.${parse(before)[2]! + 1}).`,
      ].join('\n'),
    );
  }
  if (before && minorOf(version) !== minorOf(before) && !staged.includes(CHANGELOG)) {
    errors.push(`A minor subiu (${before} → ${version}): a entrada ${minorOf(version)}.0 do changelog precisa ir no mesmo commit.`);
  }
}

if (errors.length) {
  console.error(`\nVersão/changelog: ${errors.length} problema(s)\n- ${errors.join('\n- ')}\n`);
  process.exit(1);
}
console.log(`Versão ${version} ok (changelog até ${top?.version}).`);
