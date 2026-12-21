// Gera os SVGs fixos do perfil: cabeçalho, títulos, cards e rodapé.
// Uso: node profile/gen-assets.mjs
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  AMBER, BG, BLUE, BORDER, DIM, GREEN, GREEN2, MONO, MUTED, PANEL, PANEL2, PINK, RED, TEXT,
  chips, panel, paragraph, svg, text, wrap,
} from './theme.mjs';

const OUT = dirname(fileURLToPath(import.meta.url));
const save = (name, content) => {
  writeFileSync(join(OUT, name), content);
  console.log('ok', name);
};

// ------------------------------------------------------------------ cabeçalho
function header() {
  const W = 1200, H = 340;
  const tx = 652, ty = 40, tw = 500, th = 262; // terminal
  const lines = [
    [['$ ', GREEN], ['npm test -- --perfil gustavo', TEXT]],
    [['PASS', 'badge'], ['  qa/noxtec.spec.ts', TEXT]],
    [['  ✓ ', GREEN], ['732 cenários em UI, API e banco', MUTED]],
    [['  ✓ ', GREEN], ['253 achados · 10 entregas barradas', MUTED]],
    [['PASS', 'badge'], ['  front/perpart.spec.ts', TEXT]],
    [['  ✓ ', GREEN], ["GeraDoc's: de 8 h para 40 min", MUTED]],
    [['  ✓ ', GREEN], ['Estacione: design, logo e PWA em 1 mês', MUTED]],
    [['Tests: ', TEXT], ['4 passed', GREEN], [', 4 total', MUTED]],
  ];
  const lx = tx + 24, ly0 = ty + 64, lh = 22, size = 13;
  let term = '';
  lines.forEach((parts, i) => {
    const y = ly0 + i * lh;
    let x = lx, line = '';
    for (const [s, color] of parts) {
      if (color === 'badge') {
        line += `<rect x="${x}" y="${y - 13}" width="40" height="18" rx="3" fill="${GREEN}"/>`;
        line += text(x + 20, y, s, { size: 11, fill: BG, font: MONO, weight: 800, anchor: 'middle' });
        x += 40;
      } else {
        line += text(x, y, s, { size, fill: color, font: MONO, extra: 'xml:space="preserve"' });
        x += s.length * size * 0.6;
      }
    }
    const begin = (0.5 + i * 0.32).toFixed(2);
    term += `<g class="ln" style="animation-delay:${begin}s">${line}</g>`;
  });
  const cy = ly0 + lines.length * lh;
  term += text(lx, cy, '$', { size, fill: GREEN, font: MONO });
  term += `<rect class="cur" x="${lx + 14}" y="${cy - 12}" width="8" height="15" fill="${GREEN}"/>`;

  const body = `
<style>@keyframes in{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}} @keyframes bl{50%{opacity:0}} .ln{animation:in .25s ease-out both} .intro{animation:in .9s ease-out .1s both} .cur{animation:bl 1s steps(1) 3.2s infinite}</style>
<defs>
  <pattern id="hg" width="28" height="28" patternUnits="userSpaceOnUse"><path d="M28 0H0V28" fill="none" stroke="${BORDER}" stroke-opacity=".55"/></pattern>
  <radialGradient id="g1" cx=".12" cy=".15" r=".55"><stop offset="0" stop-color="${GREEN}" stop-opacity=".20"/><stop offset="1" stop-color="${GREEN}" stop-opacity="0"/></radialGradient>
  <radialGradient id="g2" cx=".9" cy=".95" r=".45"><stop offset="0" stop-color="${AMBER}" stop-opacity=".10"/><stop offset="1" stop-color="${AMBER}" stop-opacity="0"/></radialGradient>
  <linearGradient id="name" x1="0" x2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#c9f7e3"/><stop offset="1" stop-color="${GREEN}"/></linearGradient>
</defs>
<rect width="${W}" height="${H}" rx="16" fill="${BG}"/>
<rect width="${W}" height="${H}" rx="16" fill="url(#hg)" opacity=".6"/>
<rect width="${W}" height="${H}" rx="16" fill="url(#g1)"/>
<rect width="${W}" height="${H}" rx="16" fill="url(#g2)"/>
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="16" fill="none" stroke="${BORDER}"/>

<circle cx="58" cy="50" r="4.5" fill="${GREEN}"><animate attributeName="opacity" values="1;.25;1" dur="1.8s" repeatCount="indefinite"/></circle>
${text(72, 55, '~/gustavobione  ·  disponível agora  ·  Recife, PE', { size: 12.5, fill: MUTED, font: MONO, extra: 'xml:space="preserve" letter-spacing="1"' })}

<g class="intro">
${text(54, 152, 'Gustavo Bione', { size: 64, fill: 'url(#name)', weight: 800, extra: 'letter-spacing="-1.5"' })}
${text(58, 198, 'QA & Dev Web Júnior', { size: 27, fill: TEXT, weight: 600 })}
${text(58, 234, 'Eu testo, construo e desenho software para a web.', { size: 16.5, fill: MUTED })}
${chips(58, 258, ['QA', 'FRONT-END', 'UX/UI'], GREEN, 10, 14)}
</g>

<rect x="${tx}" y="${ty}" width="${tw}" height="${th}" rx="12" fill="${PANEL}" stroke="${BORDER}"/>
<path d="M${tx} ${ty + 34} H${tx + tw}" stroke="${BORDER}"/>
<circle cx="${tx + 20}" cy="${ty + 17}" r="5.5" fill="${RED}" fill-opacity=".85"/>
<circle cx="${tx + 38}" cy="${ty + 17}" r="5.5" fill="${AMBER}" fill-opacity=".85"/>
<circle cx="${tx + 56}" cy="${ty + 17}" r="5.5" fill="${GREEN}" fill-opacity=".85"/>
${text(tx + tw / 2, ty + 22, 'test-runner', { size: 12, fill: DIM, font: MONO, anchor: 'middle' })}
${term}`;
  return svg(W, H, body, 'Gustavo Bione — QA & Dev Web Júnior em Recife, disponível agora');
}

// ------------------------------------------------------------------ títulos de seção
function title(num, label, comment) {
  const W = 880, H = 60;
  const body = `${panel(W, H, { r: 12, grid: false })}
<rect x="16" y="15" width="44" height="30" rx="7" fill="${GREEN}" fill-opacity=".12" stroke="${GREEN}" stroke-opacity=".45"/>
${text(38, 35, num, { size: 14, fill: GREEN, font: MONO, weight: 700, anchor: 'middle' })}
${text(76, 38, label, { size: 22, fill: TEXT, weight: 700 })}
${text(W - 20, 36, comment, { size: 13, fill: DIM, font: MONO, anchor: 'end' })}`;
  return svg(W, H, body, `${num} · ${label}`);
}

// ------------------------------------------------------------------ sobre
function about() {
  const W = 880, P = 32, inner = W - 2 * P;
  let y = P + 6;
  let body = text(P, y, 'sobre.md', { size: 12, fill: DIM, font: MONO });
  y += 34;
  const intro = paragraph(P, y,
    'Testo software e também construo. Trabalhei mais de 2 anos em times de produto, como QA e como dev front-end. ' +
    'Antes disso, foram 6 anos em faturamento e contabilidade, então estou acostumado a ler processo e conferir número.',
    { size: 16.5, maxWidth: inner, fill: TEXT });
  body += intro.body;
  y += intro.height + 18;

  // áreas
  const areas = [
    ['QA', GREEN, 'Testes manuais, exploratórios e de regressão em UI, API (Postman) e banco (SQL). Playwright para passadas de tela com evidência.'],
    ['FRONT-END', BLUE, 'Interfaces em React e Next.js com TypeScript, do Figma até o código.'],
    ['UX/UI', PINK, 'Desenho no Figma, monto protótipo e testo com quem vai usar antes de codar.'],
  ];
  const gap = 16, cw = (inner - 2 * gap) / 3;
  const paras = areas.map(([, , desc], i) =>
    paragraph(P + i * (cw + gap) + 18, y + 62, desc, { size: 13.5, maxWidth: cw - 36 }));
  const areaH = Math.max(...paras.map((p) => 62 + p.height + 8));
  areas.forEach(([lab, color], i) => {
    const x = P + i * (cw + gap);
    body += `<rect x="${x}" y="${y}" width="${cw}" height="${areaH}" rx="10" fill="${PANEL2}" stroke="${BORDER}"/>`;
    body += `<rect x="${x}" y="${y + 16}" width="3" height="22" rx="1.5" fill="${color}"/>`;
    body += text(x + 18, y + 33, lab, { size: 13, fill: color, font: MONO, weight: 700, extra: 'letter-spacing="1"' });
    body += paras[i].body;
  });
  y += areaH + gap;

  // números
  const metrics = [
    ['732', GREEN, 'cenários testados na Noxtec'],
    ['253', AMBER, 'achados, 71 deles bugs'],
    ['−92%', BLUE, "no tempo de criar documento no GeraDoc's"],
    ['1 mês', PINK, 'para entregar o PWA Estacione'],
  ];
  const mw = (inner - 3 * gap) / 4, mh = 104;
  metrics.forEach(([n, color, lab], i) => {
    const x = P + i * (mw + gap);
    body += `<rect x="${x}" y="${y}" width="${mw}" height="${mh}" rx="10" fill="${color}" fill-opacity=".06" stroke="${color}" stroke-opacity=".30"/>`;
    body += text(x + 18, y + 44, n, { size: 32, fill: color, weight: 800, extra: 'letter-spacing="-.5"' });
    body += paragraph(x + 18, y + 70, lab, { size: 12.5, maxWidth: mw - 30, lh: 1.4 }).body;
  });
  y += mh + P;
  return svg(W, y, panel(W, y) + body, 'Sobre: QA e dev front-end, 2 anos em times de produto');
}

// ------------------------------------------------------------------ experiência
function experience() {
  const W = 880, P = 32;
  const jobs = [
    {
      company: 'Noxtec', sub: 'healthtech', role: 'Tester QA Júnior', date: 'ago–dez/2026', color: GREEN,
      items: [
        '115 tasks e 732 cenários testados em UI, API (Postman) e banco (SQL).',
        '253 achados: 71 bugs, 8 de segurança e 9 de alta severidade. 10 entregas barradas antes do cliente.',
        'Teste de API de 1,0 para 6,2 cenários por hora. 15 manuais publicados e teste de estresse com 20 usuários.',
      ],
    },
    {
      company: 'Perpart', sub: 'Governo de PE', role: 'Estagiário → Auxiliar Técnico · Front-end, UX/UI e QA', date: 'out/2024–ago/2026', color: BLUE,
      items: [
        'Estacione: fiz o design e a logo no Figma e o front em Next.js. PWA entregue em 1 mês; ajudei na API em NestJS.',
        "GeraDoc's 3.0: redesign e front-end. Criar um documento caiu de ~8 h para ~40 min.",
        'Regularize (com a SETD): QA da integração entre front e back.',
        'Sistema de Ordens de Serviço em Google Apps Script para a regularização fundiária.',
      ],
    },
    {
      company: 'Criamax', sub: '', role: 'Sites e lojas virtuais', date: '2023', color: PINK,
      items: ['Sites e lojas no Figma, Shopify e Wix, com automação no Zapier: +100% de leads.'],
    },
  ];
  const rail = P + 10, cx = P + 40, maxW = W - cx - P;
  let y = P + 6;
  let body = text(P, y, 'experiencia.log', { size: 12, fill: DIM, font: MONO });
  y += 40;
  const top = y;
  let dots = '';
  for (const j of jobs) {
    dots += `<circle cx="${rail}" cy="${y - 6}" r="7" fill="${PANEL}" stroke="${j.color}" stroke-width="2.5"/><circle cx="${rail}" cy="${y - 6}" r="2.5" fill="${j.color}"/>`;
    body += text(cx, y, j.company, { size: 20, fill: TEXT, weight: 700 });
    if (j.sub) body += text(cx + j.company.length * 20 * 0.56 + 10, y, j.sub, { size: 13, fill: j.color, font: MONO });
    body += text(W - P, y, j.date, { size: 12.5, fill: DIM, font: MONO, anchor: 'end' });
    y += 24;
    body += text(cx, y, j.role, { size: 14, fill: MUTED, weight: 600 });
    y += 26;
    for (const it of j.items) {
      const lines = wrap(it, 14, maxW - 18);
      body += text(cx, y, '›', { size: 15, fill: j.color, font: MONO, weight: 700 });
      lines.forEach((l, k) => { body += text(cx + 18, y + k * 21, l, { size: 14, fill: MUTED }); });
      y += lines.length * 21 + 6;
    }
    y += 26;
  }
  const last = y - 26;
  const railLine = `<path d="M${rail} ${top - 6} V${last - 30}" stroke="${BORDER}" stroke-width="2" stroke-dasharray="3 5"/>`;
  const H = last + P - 10;
  return svg(W, H, panel(W, H) + railLine + body + dots, 'Experiência: Noxtec, Perpart e Criamax');
}

// ------------------------------------------------------------------ cards de projeto
// Animações dos cards. Tudo com `both`: sem suporte a animação, o card aparece parado e inteiro.
const cardStyle = (delay, W) => `<style>
@keyframes up{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
@keyframes grow{from{transform:scaleX(0)}to{transform:scaleX(1)}}
@keyframes sweep{0%{transform:translateX(0)}55%,100%{transform:translateX(${W + 180}px)}}
@keyframes pulse{0%,100%{opacity:1}50%{opacity:.45}}
@keyframes nudge{0%,85%,100%{transform:none}92%{transform:translate(3px,-3px)}}
.a1{animation:up .5s ease-out .05s both}.a2{animation:up .5s ease-out .2s both}
.a3{animation:up .5s ease-out .35s both}.a4{animation:up .5s ease-out .5s both}
.bar{transform-box:fill-box;transform-origin:left;animation:grow .7s cubic-bezier(.2,.7,.2,1) .1s both}
.sw{animation:sweep 5s ease-in-out ${delay}s infinite}
.pl{animation:pulse 2.4s ease-in-out infinite}
.ar{transform-box:fill-box;animation:nudge 4s ease-in-out ${delay}s infinite}
</style>`;

// Brilho que corre pela borda de cima do card (fica fora do card quando parado).
const sweep = (W, color, r = 14) =>
  `<defs><linearGradient id="swg" x1="0" x2="1"><stop offset="0" stop-color="${color}" stop-opacity="0"/>` +
  `<stop offset=".5" stop-color="${color}" stop-opacity=".9"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></linearGradient>` +
  `<clipPath id="cc"><rect width="${W}" height="40" rx="${r}"/></clipPath></defs>` +
  `<g clip-path="url(#cc)"><rect class="sw" x="-180" y="0" width="180" height="3" fill="url(#swg)"/></g>`;

function project({ tag, name, desc, stack, color, badge }, i = 0) {
  const W = 440, H = 250, P = 24;
  let body = cardStyle((i * 0.8).toFixed(1), W) + panel(W, H) + sweep(W, color);
  body += `<rect class="bar" x="${P}" y="0" width="56" height="3" rx="1.5" fill="${color}"/>`;
  let head = text(P, 40, tag, { size: 11, fill: color, font: MONO, weight: 700, extra: 'letter-spacing="1.2"' });
  if (badge) {
    const [lab, bc] = badge;
    const bw = lab.length * 11 * 0.6 + 34;
    const bx = W - P - bw;
    head += `<rect x="${bx}" y="24" width="${bw}" height="22" rx="11" fill="${bc}" fill-opacity=".14" stroke="${bc}" stroke-opacity=".5"/>`;
    head += `<circle class="pl" cx="${bx + 13}" cy="35" r="3.5" fill="${bc}"/>`;
    head += text(bx + 22, 39, lab, { size: 11, fill: bc, font: MONO, weight: 700 });
  } else {
    head += `<g class="ar">${text(W - P, 40, 'github ↗', { size: 11.5, fill: DIM, font: MONO, anchor: 'end' })}</g>`;
  }
  body += `<g class="a1">${head}</g>`;
  body += `<g class="a2">${text(P, 76, name, { size: 22, fill: TEXT, weight: 700 })}</g>`;
  body += `<g class="a3">${paragraph(P, 106, desc, { size: 14, maxWidth: W - 2 * P, lh: 1.5 }).body}</g>`;
  body += `<g class="a4">${chips(P, H - P - 24, stack, MUTED, 7, 11.5)}</g>`;
  return svg(W, H, body, `${name}: ${desc}`);
}

const PROJECTS = {
  'project-perpart': {
    tag: 'DESAFIO DE EFETIVAÇÃO', name: 'Desafio Perpart', color: BLUE, badge: ['finalista', AMBER],
    desc: 'Sistema de aluguel de jogos de tabuleiro: catálogo, empréstimos e painel do admin com logs de auditoria em tempo real.',
    stack: ['NestJS', 'Prisma', 'Next.js 16', 'Socket.io'],
  },
  'project-elitedev': {
    tag: 'TESTE TÉCNICO · FULL-STACK', name: 'Elite Dev: Filmes TMDb', color: GREEN,
    desc: 'Busca de filmes no TMDb, favoritos e listas compartilháveis. API REST versionada (V1 a V4) testada no Postman e deploy em AWS EC2 + RDS.',
    stack: ['Django', 'MySQL', 'React', 'Docker', 'AWS'],
  },
  'project-autou': {
    tag: 'IA · FULL-STACK', name: 'AutoU: classificador de e-mails', color: AMBER,
    desc: 'Classifica e-mails em produtivo ou improdutivo com o Gemini e sugere resposta. Resolvi os timeouts da IA rodando as chamadas em threadpool.',
    stack: ['FastAPI', 'Gemini', 'React', 'shadcn/ui'],
  },
  'project-catalogo': {
    tag: 'FRONT-END · SPA', name: 'Catálogo de Livros V2.0', color: BLUE,
    desc: 'Catálogo com rotas, dashboard e recomendações. Separei componentes de lógica e de tela e criei o hook useLocalStorage.',
    stack: ['React', 'React Router', 'Tailwind', 'shadcn/ui'],
  },
  'project-novashop': {
    tag: 'ANÁLISE DE DADOS', name: 'NovaShop', color: PINK,
    desc: 'Case de e-commerce: sazonalidade dos pedidos, o pico de novembro e por que o cancelamento é alto no tráfego pago.',
    stack: ['Python', 'pandas', 'Jupyter'],
  },
  'project-quadro': {
    tag: 'JOGO EDUCATIVO · FACULDADE', name: 'Quadro a Quadro', color: GREEN, badge: ['jogável', GREEN],
    desc: 'Jogo sobre animação como recurso multimídia, feito em dupla. Publicado no itch.io, com pipeline de mídia em Python + FFmpeg.',
    stack: ['Godot 4', 'GDScript', 'Python', 'FFmpeg'],
  },
};

// ------------------------------------------------------------------ jogos (cards menores)
function game({ name, desc, stack, color }, i = 0) {
  const W = 284, H = 160, P = 20;
  let body = cardStyle((1 + i * 0.9).toFixed(1), W) + panel(W, H) + sweep(W, color);
  body += `<rect class="bar" x="${P}" y="0" width="40" height="3" rx="1.5" fill="${color}"/>`;
  body += `<g class="a1">${text(P, 40, name, { size: 17, fill: TEXT, weight: 700 })}</g>`;
  body += `<g class="a2">${paragraph(P, 66, desc, { size: 13, maxWidth: W - 2 * P, lh: 1.45 }).body}</g>`;
  body += `<g class="a3">${chips(P, H - P - 24, stack, MUTED, 6, 11)}</g>`;
  return svg(W, H, body, `${name}: ${desc}`);
}

const GAMES = {
  'game-samurai': { name: 'Samurai Ishido', color: PINK, stack: ['Unity', 'C#', 'Git LFS'],
    desc: 'Metroidvania 2D. Fiz level design e programação e montei o Git Flow do time.' },
  'game-samurai-rpg': { name: 'Samurai Ishido: RPG', color: AMBER, stack: ['Python'],
    desc: 'RPG de texto no terminal: combate D20, sistema de honra e vários finais.' },
  'game-cyberflight': { name: 'CyberFlight', color: BLUE, stack: ['Processing'],
    desc: 'Jogo em Processing feito para a faculdade. Todo o código é meu.' },
};

// ------------------------------------------------------------------ rodapé
function footer() {
  const W = 880, H = 76;
  const body = `${panel(W, H, { r: 12, grid: false })}
<circle cx="36" cy="38" r="11" fill="${GREEN}" fill-opacity=".14" stroke="${GREEN}" stroke-opacity=".6"/>
<path d="M31 38.5l3.5 3.5 6.5-7" fill="none" stroke="${GREEN}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
${text(60, 44, 'Obrigado pela visita.', { size: 17, fill: TEXT, weight: 600 })}
${text(W - 24, 43, '$ exit 0', { size: 13, fill: GREEN2, font: MONO, anchor: 'end' })}`;
  return svg(W, H, body, 'Obrigado pela visita');
}

// ------------------------------------------------------------------ saída
save('header.svg', header());
const TITLES = {
  about: ['01', 'Sobre', '// quem sou'],
  experience: ['02', 'Experiência', '// onde trabalhei'],
  projects: ['03', 'Projetos em destaque', '// o que construí'],
  games: ['04', 'Jogos da faculdade', '// cada um numa tecnologia'],
  stack: ['05', 'Stack', '// com o que trabalho'],
  stats: ['06', 'Atividade', '// atualizado todo dia'],
  contact: ['07', 'Contato', '// bora conversar'],
};
for (const [k, v] of Object.entries(TITLES)) save(`title-${k}.svg`, title(...v));
save('about.svg', about());
save('experience.svg', experience());
Object.entries(PROJECTS).forEach(([k, v], i) => save(`${k}.svg`, project(v, i)));
Object.entries(GAMES).forEach(([k, v], i) => save(`${k}.svg`, game(v, i)));
save('footer.svg', footer());
