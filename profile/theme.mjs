// Paleta e helpers compartilhados pelos geradores de SVG do perfil.
// Identidade: "test runner" — verde de teste passando, âmbar de achado, fundo escuro.

export const BG = '#0b0f14';
export const PANEL = '#10161f';
export const PANEL2 = '#151d29';
export const BORDER = '#222c3a';
export const TEXT = '#e6edf3';
export const MUTED = '#8b98a8';
export const DIM = '#5b6779';
export const GREEN = '#3ddc97';
export const GREEN2 = '#16a36b';
export const AMBER = '#fbbf24';
export const RED = '#f87171';
export const BLUE = '#60a5fa';
export const PINK = '#f472b6';

export const SANS = "'Segoe UI',Inter,Roboto,'Helvetica Neue',Arial,sans-serif";
export const MONO = "'JetBrains Mono','Cascadia Code',Consolas,'SF Mono',Menlo,monospace";

export const esc = (s) =>
  String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

export const svg = (w, h, body, title = '') =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img">\n` +
  `<title>${esc(title)}</title>\n${body}\n</svg>\n`;

export const text = (x, y, s, { size = 16, fill = TEXT, font = SANS, weight = 400, anchor = 'start', extra = '' } = {}) =>
  `<text x="${x}" y="${y}" font-family="${font}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}" ${extra}>${esc(s)}</text>`;

// Largura aproximada de um texto (sem medir fonte de verdade).
export const textWidth = (s, size, font = SANS) => s.length * size * (font === MONO ? 0.6 : 0.53);

// Quebra um texto em linhas que cabem em `maxWidth`.
export function wrap(s, size, maxWidth, font = SANS) {
  const lines = [];
  let cur = '';
  for (const word of s.split(' ')) {
    const next = cur ? `${cur} ${word}` : word;
    if (textWidth(next, size, font) > maxWidth && cur) {
      lines.push(cur);
      cur = word;
    } else cur = next;
  }
  if (cur) lines.push(cur);
  return lines;
}

export const paragraph = (x, y, s, { size = 15, lh = 1.55, maxWidth = 400, fill = MUTED, font = SANS } = {}) => {
  const lines = wrap(s, size, maxWidth, font);
  const body = lines.map((l, i) => text(x, y + i * size * lh, l, { size, fill, font })).join('');
  return { body, height: lines.length * size * lh };
};

// Etiqueta arredondada; devolve { body, w }.
export function chip(x, y, label, color = GREEN, size = 12) {
  const w = Math.round(textWidth(label, size, MONO)) + 20;
  const h = Math.max(24, size + 14);
  const body =
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${color}" fill-opacity=".10" stroke="${color}" stroke-opacity=".40"/>` +
    text(x + w / 2, y + h / 2 + size * 0.36, label, { size, fill: color, font: MONO, weight: 600, anchor: 'middle' });
  return { body, w };
}

export function chips(x, y, labels, color = GREEN, gap = 8, size = 12) {
  let out = '';
  for (const lab of labels) {
    const { body, w } = chip(x, y, lab, color, size);
    out += body;
    x += w + gap;
  }
  return out;
}

// Fundo padrão dos cards: painel, grade fina e borda.
export const panel = (w, h, { r = 14, grid = true } = {}) =>
  `<defs><pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse">` +
  `<path d="M24 0H0V24" fill="none" stroke="${BORDER}" stroke-opacity=".45" stroke-width="1"/></pattern></defs>` +
  `<rect width="${w}" height="${h}" rx="${r}" fill="${PANEL}"/>` +
  (grid ? `<rect width="${w}" height="${h}" rx="${r}" fill="url(#grid)" opacity=".5"/>` : '') +
  `<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="${r}" fill="none" stroke="${BORDER}"/>`;
