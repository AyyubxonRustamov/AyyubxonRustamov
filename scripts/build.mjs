// Renders the profile README images into assets/ in the terminal style of arumar.uz.
// Usage: node scripts/build.mjs   (no dependencies; Node 18+)
//
// GitHub shows README images through its image proxy as plain <img>: no JavaScript and no
// external fonts, but CSS and SMIL animations inside the SVG still run. So the font is
// embedded (Cascadia Code, SIL OFL — see fonts/OFL.txt) and all motion is CSS/SMIL.
import { readFileSync, writeFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const font = readFileSync(new URL('fonts/cascadia-code-latin-wght-normal.woff2', root)).toString('base64');

// Design tokens from the site (src/styles/global.css in the portfolio repo).
const c = {
  bg: '#09090b',
  surface: '#111113',
  raised: '#141416',
  surfaceAccent: '#101312',
  text: '#f4f5f7',
  muted: '#b7bdc2',
  accent: '#39e9a7',
  border: '#34383b',
  borderAccent: '#315246',
  borderActive: '#3d8b6e',
};

// Cascadia Code is monospaced: every glyph advances 1200/2048 em.
const ADVANCE = 1200 / 2048;
const textWidth = (text, size) => [...text].length * ADVANCE * size;
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function svg({ width, height, title, body, css = '' }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(title)}">
<title>${esc(title)}</title>
<style>
@font-face { font-family: 'Cascadia'; src: url(data:font/woff2;base64,${font}) format('woff2'); font-weight: 200 700; }
text { font-family: 'Cascadia', Consolas, ui-monospace, monospace; }
.in { opacity: 0; animation: in 0.45s ease-out forwards; }
@keyframes in { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
@keyframes blink { 0%, 49% { opacity: 1; } 50%, 100% { opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .in { animation: none; opacity: 1; } * { animation: none !important; } }
${css}
</style>
${body}
</svg>
`;
}

/** Window frame shared by every image: rounded panel with a title bar, like the site's panels. */
function windowFrame({ width, height, left, right }) {
  return `<rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="10" fill="${c.raised}"/>
<path d="M0.5 44 V10.5 a10 10 0 0 1 10 -10 H${width - 10.5} a10 10 0 0 1 10 10 V44 Z" fill="${c.surface}"/>
<path d="M1 44.5 H${width - 1}" stroke="${c.border}"/>
<rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="10" fill="none" stroke="${c.border}"/>
<text x="20" y="27" font-size="13" fill="${c.muted}">${left}</text>
<text x="${width - 20}" y="27" font-size="13" fill="${c.accent}" text-anchor="end">${right}</text>`;
}

/** Types `text` out one character at a time, starting at `begin` seconds. */
function typed({ x, y, text, size, fill, begin, perChar = 0.08, id }) {
  const w = textWidth(text, size);
  const steps = [...text].map((_, i) => ((i + 1) * w) / text.length);
  const values = ['0', ...steps.map((v) => v.toFixed(1))].join(';');
  return `<clipPath id="${id}"><rect x="${x}" y="${y - size}" height="${size * 1.4}" width="0">
  <animate attributeName="width" values="${values}" calcMode="discrete" begin="${begin}s" dur="${(text.length * perChar).toFixed(2)}s" fill="freeze"/>
</rect></clipPath>
<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" clip-path="url(#${id})">${esc(text)}</text>`;
}

const delay = (s) => `style="animation-delay:${s}s"`;

// ---------------------------------------------------------------- header

function header() {
  const W = 840;
  const H = 316;
  const P = 32;
  const name = 'Ayyubxon Rustamov';
  const nameSize = 46;
  const chips = ['SCADA for 2,500+ solar plants', 'Leading 5 backend engineers', 'Open to remote and relocation'];

  let x = P;
  const chipSize = 13;
  const chipEls = chips
    .map((label, i) => {
      const w = textWidth(label, chipSize) + 28;
      const el = `<g class="in" ${delay(2.1 + i * 0.15)}>
  <rect x="${x}" y="248" width="${w.toFixed(1)}" height="34" rx="5" fill="${c.surfaceAccent}" stroke="${c.borderAccent}"/>
  <text x="${x + 14}" y="270" font-size="${chipSize}" fill="${c.text}">${esc(label)}</text>
</g>`;
      x += w + 12;
      return el;
    })
    .join('\n');

  const cursorX = P + textWidth(name, nameSize) + 8;
  const body = `${windowFrame({ width: W, height: H, left: 'arumar — zsh', right: 'arumar.uz' })}
<text x="${P}" y="90" font-size="17" fill="${c.accent}">$</text>
${typed({ x: P + 20, y: 90, text: 'whoami', size: 17, fill: c.text, begin: 0.4, id: 'whoami' })}
<g class="in" ${delay(1.05)}>
  <text x="${P}" y="152" font-size="${nameSize}" font-weight="700" fill="${c.text}" letter-spacing="-0.5">${name}</text>
  <rect class="cursor" x="${cursorX.toFixed(1)}" y="117" width="14" height="44" fill="${c.accent}"/>
</g>
<text class="in" ${delay(1.45)} x="${P}" y="192" font-size="20" font-weight="700" fill="${c.accent}">Backend Engineer · Team Lead</text>
<text class="in" ${delay(1.7)} x="${P}" y="224" font-size="16" fill="${c.muted}">Node.js / TypeScript · Java / Spring Boot · PostgreSQL · Redis</text>
${chipEls}`;

  return svg({
    width: W,
    height: H,
    title:
      'Terminal window. $ whoami: Ayyubxon Rustamov, Backend Engineer · Team Lead. Node.js / TypeScript, Java / Spring Boot, PostgreSQL, Redis. SCADA for 2,500+ solar plants; leading 5 backend engineers; open to remote and relocation.',
    css: `.cursor { animation: blink 1.1s step-end infinite 1.6s; }`,
    body,
  });
}

// ---------------------------------------------------------------- case study cards

function caseCard({ file, company, title, summary, stats, latency, title_ }) {
  const W = 410;
  const H = 300;
  const P = 22;

  const statEls = stats
    .map(
      (s, i) => `<g class="in" ${delay(0.5 + i * 0.12)}>
  <rect x="${P + i * 186}" y="138" width="176" height="56" rx="5" fill="${c.surfaceAccent}" stroke="${c.borderAccent}"/>
  <rect x="${P + i * 186}" y="138" width="2" height="56" fill="${c.accent}"/>
  <text x="${P + i * 186 + 14}" y="164" font-size="19" font-weight="700" fill="${c.text}">${esc(s.value)}</text>
  <text x="${P + i * 186 + 14}" y="183" font-size="11" fill="${c.muted}">${esc(s.label)}</text>
</g>`,
    )
    .join('\n');

  // Latency bars: before fills the track, after is drawn to scale (never thinner than 4px).
  const trackX = P + 64;
  const trackW = W - P - 92 - trackX;
  const afterW = Math.max(4, (trackW * latency.after.ms) / latency.before.ms);
  const bar = (y, w, fill, begin, dur) => `<rect x="${trackX}" y="${y}" width="0" height="8" rx="2" fill="${fill}">
  <animate attributeName="width" from="0" to="${w.toFixed(1)}" begin="${begin}s" dur="${dur}s" fill="freeze" calcMode="spline" keySplines="0.4 0 0.2 1"/>
</rect>`;

  const body = `${windowFrame({ width: W, height: H, left: `<tspan fill="${c.accent}">$</tspan> cat ./projects/${file}.md`, right: company })}
<text class="in" ${delay(0.15)} x="${P}" y="84" font-size="25" font-weight="700" fill="${c.text}">${esc(title)}</text>
<text class="in" ${delay(0.3)} x="${P}" y="108" font-size="12" fill="${c.muted}">${esc(summary[0])}</text>
<text class="in" ${delay(0.3)} x="${P}" y="124" font-size="12" fill="${c.muted}">${esc(summary[1])}</text>
${statEls}
<g class="in" ${delay(0.8)}>
  <rect x="${P}" y="206" width="${W - 2 * P}" height="74" rx="5" fill="${c.surface}" stroke="${c.border}"/>
  <text x="${P + 12}" y="226" font-size="10.5" font-weight="700" fill="${c.accent}" letter-spacing="0.4">${esc(latency.label.toUpperCase())}</text>
  <text x="${P + 12}" y="250" font-size="11" fill="${c.muted}">before</text>
  <text x="${P + 12}" y="268" font-size="11" fill="${c.muted}">after</text>
  <rect x="${trackX}" y="242" width="${trackW}" height="8" rx="2" fill="${c.surfaceAccent}"/>
  <rect x="${trackX}" y="260" width="${trackW}" height="8" rx="2" fill="${c.surfaceAccent}"/>
  <text x="${W - P - 12}" y="250" font-size="11" font-weight="700" fill="${c.text}" text-anchor="end">${esc(latency.before.value)}</text>
  <text x="${W - P - 12}" y="268" font-size="11" font-weight="700" fill="${c.accent}" text-anchor="end">${esc(latency.after.value)}</text>
</g>
${bar(242, trackW, c.borderActive, 1.1, 1.1)}
${bar(260, afterW, c.accent, 2.3, 0.15)}`;

  return svg({ width: W, height: H, title: title_, body });
}

const scada = caseCard({
  file: 'scada',
  company: 'INNASOFT',
  title: 'SCADA Platform',
  summary: ['Monitoring and operations for solar plants.', 'Built from scratch; I lead its backend.'],
  stats: [
    { value: '2,500+', label: 'solar plants' },
    { value: '6,000+', label: 'devices' },
  ],
  latency: { label: 'Dashboard API at peak', before: { value: '10–15 s', ms: 15000 }, after: { value: '200–300 ms', ms: 300 } },
  title_:
    'SCADA Platform at INNASOFT, built from scratch: monitoring and operations for 2,500+ solar plants and 6,000+ devices. Dashboard API at peak: 10–15 s before, 200–300 ms after.',
});

const smartSchool = caseCard({
  file: 'smart-school',
  company: 'Fizmasoft',
  title: 'Smart School',
  summary: ['Face ID attendance for 326 schools. Backend', 'built from scratch to production.'],
  stats: [
    { value: '1M+', label: 'attendance records / day' },
    { value: '493K', label: 'students' },
  ],
  latency: { label: 'Attendance API at peak', before: { value: '200–500 ms', ms: 500 }, after: { value: '20–30 ms', ms: 30 } },
  title_:
    'Smart School at Fizmasoft, backend built from scratch: Face ID attendance for 326 schools and 493K students, 1M+ records a day. Attendance API at peak: 200–500 ms before, 20–30 ms after.',
});

const out = { 'header.svg': header(), 'scada.svg': scada, 'smart-school.svg': smartSchool };
for (const [name, content] of Object.entries(out)) {
  writeFileSync(new URL(`assets/${name}`, root), content);
  console.log(`assets/${name}  ${(content.length / 1024).toFixed(0)} KB`);
}
