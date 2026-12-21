// Gera os cards de atividade com dados reais da conta (API GraphQL do GitHub).
// Uso: GH_TOKEN=... node profile/gen-stats.mjs
// No Action, usa o GITHUB_TOKEN (só dados públicos) ou o secret METRICS_TOKEN,
// um token pessoal com `read:user` que também conta contribuições privadas.
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { AMBER, BLUE, BORDER, DIM, GREEN, MONO, MUTED, PANEL2, PINK, TEXT, panel, svg, text } from './theme.mjs';

const OUT = dirname(fileURLToPath(import.meta.url));
const USER = process.env.GH_USER || 'gustavobione';
const TOKEN = process.env.GH_TOKEN;
if (!TOKEN) {
  console.error('Defina GH_TOKEN.');
  process.exit(1);
}

async function gql(query, variables) {
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { Authorization: `bearer ${TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables }),
  });
  const json = await res.json();
  if (json.errors || !json.data) throw new Error(JSON.stringify(json.errors || json));
  return json.data;
}

const Q_YEAR = `query($login:String!,$from:DateTime!,$to:DateTime!){
  user(login:$login){ createdAt
    repositories(ownerAffiliations:OWNER){ totalCount }
    contributionsCollection(from:$from,to:$to){
      totalCommitContributions totalPullRequestContributions totalIssueContributions
      contributionCalendar{ totalContributions weeks{ contributionDays{ date contributionCount } } }
    } } }`;

// ------------------------------------------------------------------ coleta
const now = new Date();
const yearAgo = new Date(now.getTime() - 365 * 864e5);
const first = (await gql(Q_YEAR, { login: USER, from: yearAgo.toISOString(), to: now.toISOString() })).user;
const lastYear = first.contributionsCollection;
const weeks = lastYear.contributionCalendar.weeks.map((w) => w.contributionDays);

let total = 0, commits = 0, prs = 0;
for (let y = new Date(first.createdAt).getUTCFullYear(); y <= now.getUTCFullYear(); y++) {
  const c = (await gql(Q_YEAR, { login: USER, from: `${y}-01-01T00:00:00Z`, to: `${y}-12-31T23:59:59Z` }))
    .user.contributionsCollection;
  total += c.contributionCalendar.totalContributions;
  commits += c.totalCommitContributions;
  prs += c.totalPullRequestContributions;
}
const days = weeks.flat();
const activeDays = days.filter((d) => d.contributionCount > 0).length;
const fmt = (n) => n.toLocaleString('pt-BR');

// ------------------------------------------------------------------ card de números
function statsCard() {
  const W = 880, H = 150, P = 24, gap = 14;
  const tiles = [
    [fmt(total), 'contribuições no total', GREEN],
    [fmt(commits), 'commits', BLUE],
    [fmt(prs), 'pull requests', AMBER],
    [fmt(first.repositories.totalCount), 'repositórios', PINK],
    [fmt(activeDays), 'dias ativos no ano', GREEN],
  ];
  const tw = (W - 2 * P - (tiles.length - 1) * gap) / tiles.length;
  let body = panel(W, H);
  body += text(P, P + 10, 'stats.json', { size: 12, fill: DIM, font: MONO });
  const y = P + 28;
  tiles.forEach(([n, lab, color], i) => {
    const x = P + i * (tw + gap);
    body += `<rect x="${x}" y="${y}" width="${tw}" height="74" rx="10" fill="${PANEL2}" stroke="${BORDER}"/>`;
    body += `<rect x="${x}" y="${y + 14}" width="3" height="20" rx="1.5" fill="${color}"/>`;
    body += text(x + 16, y + 32, n, { size: 24, fill: TEXT, weight: 800 });
    body += text(x + 16, y + 56, lab, { size: 12, fill: MUTED });
  });
  return svg(W, H, body, `Atividade no GitHub: ${total} contribuições, ${commits} commits, ${prs} pull requests`);
}

// ------------------------------------------------------------------ heatmap
function heatmap() {
  const W = 880, P = 24, cell = 11, g = 3, left = 34, top = 62;
  const max = Math.max(1, ...days.map((d) => d.contributionCount));
  const level = (n) => (n === 0 ? 0 : Math.min(4, Math.ceil((n / max) * 4)));
  const fills = [PANEL2, '#0e4a35', '#147a52', '#21b27a', GREEN];
  const gridW = weeks.length * (cell + g);
  const x0 = P + left + (W - 2 * P - left - gridW) / 2;
  const H = top + 7 * (cell + g) + 46;
  let body = panel(W, H);
  body += text(P, P + 10, 'contribuicoes.log', { size: 12, fill: DIM, font: MONO });
  body += text(W - P, P + 10, `${fmt(lastYear.contributionCalendar.totalContributions)} no último ano`,
    { size: 12.5, fill: MUTED, font: MONO, anchor: 'end' });

  const months = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  let lastMonth = -1, lastLabel = -9;
  weeks.forEach((week, wi) => {
    const m = new Date(`${week[0].date}T12:00:00Z`).getUTCMonth();
    // rótulo do mês na 1ª semana dele, sem encostar no anterior
    if (m !== lastMonth) {
      lastMonth = m;
      if (wi - lastLabel >= 3 && wi < weeks.length - 2) {
        body += text(x0 + wi * (cell + g), top - 10, months[m], { size: 10.5, fill: DIM, font: MONO });
        lastLabel = wi;
      }
    }
    week.forEach((d) => {
      const dow = new Date(`${d.date}T12:00:00Z`).getUTCDay();
      body += `<rect x="${x0 + wi * (cell + g)}" y="${top + dow * (cell + g)}" width="${cell}" height="${cell}" rx="2.5" fill="${fills[level(d.contributionCount)]}"><title>${d.date}: ${d.contributionCount}</title></rect>`;
    });
  });
  [['seg', 1], ['qua', 3], ['sex', 5]].forEach(([lab, r]) => {
    body += text(x0 - 8, top + r * (cell + g) + 9, lab, { size: 10, fill: DIM, font: MONO, anchor: 'end' });
  });
  const ly = H - 26;
  body += text(W - P - 5 * (cell + g) - 44, ly + 9, 'menos', { size: 10.5, fill: DIM, font: MONO, anchor: 'end' });
  fills.forEach((f, i) => {
    body += `<rect x="${W - P - 5 * (cell + g) - 38 + i * (cell + g)}" y="${ly}" width="${cell}" height="${cell}" rx="2.5" fill="${f}"/>`;
  });
  body += text(W - P, ly + 9, 'mais', { size: 10.5, fill: DIM, font: MONO, anchor: 'end' });
  return svg(W, H, body, 'Mapa de contribuições do último ano');
}

writeFileSync(join(OUT, 'stats.svg'), statsCard());
writeFileSync(join(OUT, 'heatmap.svg'), heatmap());
console.log(`ok stats.svg e heatmap.svg (${total} contribuições, ${commits} commits)`);
