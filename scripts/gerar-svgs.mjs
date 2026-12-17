// Gera os SVGs animados do README: node scripts/gerar-svgs.mjs assets
import { writeFileSync, mkdirSync, readdirSync, unlinkSync } from 'node:fs';

const OUT = process.argv[2] || 'assets';
mkdirSync(OUT, { recursive: true });
for (const f of readdirSync(OUT)) if (f.endsWith('.svg')) unlinkSync(`${OUT}/${f}`);

const C = {
  ink: '#eaf2f6', soft: '#a9bccb', dim: '#6d8496', line: '#1d3346',
  g: '#3fe08e', pink: '#f58ac0', lilac: '#b9a4f5', sun: '#f6c97a', cyan: '#5fd4e8', blue: '#6aa9ff',
};
const MONO = "ui-monospace, 'Cascadia Code', 'SFMono-Regular', Consolas, Menlo, monospace";
const SANS = "'Segoe UI', -apple-system, BlinkMacSystemFont, 'Helvetica Neue', Arial, sans-serif";
const SERIF = "Georgia, 'Times New Roman', serif";
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const f1 = (n) => +n.toFixed(1);
const save = (name, svg) => writeFileSync(`${OUT}/${name}`, svg.trim() + '\n');

// números pseudoaleatórios estáveis: o SVG sai igual a cada geração
function rng(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const style = `
<style>
  .mono{font-family:${MONO}} .sans{font-family:${SANS}} .serif{font-family:${SERIF}}
  .in{opacity:0;animation:in .9s ease forwards}
  @keyframes in{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
  .blink{animation:blink 1.2s steps(1) infinite} @keyframes blink{50%{opacity:0}}
  .flow{stroke-dasharray:3 7;animation:flow 1.6s linear infinite} @keyframes flow{to{stroke-dashoffset:-20}}
  @media (prefers-reduced-motion: reduce){.in{animation:none;opacity:1}}
</style>`;

const glowFilter = (id, sd = 3) => `
<filter id="${id}" x="-100%" y="-100%" width="300%" height="300%">
  <feGaussianBlur stdDeviation="${sd}" result="b"/>
  <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
</filter>`;

function chips(list, x, y, maxX, size = 12) {
  let cx = x, cy = y, out = '';
  for (const [label, col] of list) {
    const w = Math.round(label.length * size * 0.6 + 20);
    if (cx + w > maxX) { cx = x; cy += size + 20; }
    out += `<rect x="${cx}" y="${cy}" width="${w}" height="${size + 12}" rx="${(size + 12) / 2}" fill="${col}" fill-opacity=".08" stroke="${col}" stroke-opacity=".5"/>`;
    out += `<text x="${cx + w / 2}" y="${cy + size + 2}" text-anchor="middle" class="mono" font-size="${size}" fill="${col}">${esc(label)}</text>`;
    cx += w + 7;
  }
  return out;
}

// partículas de bioluminescência / neve marinha subindo
function particles(r, n, box, colors, rise = 40) {
  const [x0, y0, w, h] = box;
  let out = '';
  for (let i = 0; i < n; i++) {
    const x = f1(x0 + r() * w), y = f1(y0 + r() * h), rad = f1(0.6 + r() * 1.6);
    const col = colors[Math.floor(r() * colors.length)];
    const dur = f1(5 + r() * 7), d = f1(r() * 6);
    out += `<circle cx="${x}" cy="${y}" r="${rad}" fill="${col}" opacity="0">
      <animate attributeName="opacity" values="0;.9;0" dur="${dur}s" begin="${d}s" repeatCount="indefinite"/>
      <animateTransform attributeName="transform" type="translate" values="0 0;${f1((r() - 0.5) * 14)} ${-rise}" dur="${dur}s" begin="${d}s" repeatCount="indefinite"/>
    </circle>`;
  }
  return out;
}

/* ------------------------------------------------------------ criaturas */

// baleia-jubarte de perfil: focinho em (0,0), corpo para a direita; espelhada, nada para a direita
function whale(id, shift = 0) {
  return `
<defs>
  <linearGradient id="${id}-corpo" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#22374f"/><stop offset=".55" stop-color="#2d4864"/><stop offset="1" stop-color="#5d7f9c"/>
  </linearGradient>
</defs>
<g transform="translate(${shift} 0) scale(-1,1)">
  <path d="M0 40 C20 12 90 -4 170 2 C230 8 282 22 322 34 C336 38 346 36 352 32 L352 46 C330 54 282 64 222 70 C152 78 72 77 30 63 C12 57 2 50 0 40 Z"
        fill="url(#${id}-corpo)" stroke="${C.lilac}" stroke-opacity=".45" stroke-width="1.2"/>
  <path d="M8 50 C60 64 130 70 200 68 M14 55 C64 68 130 74 190 72 M22 59 C70 71 128 76 176 75" stroke="#8fb0c8" stroke-opacity=".35" fill="none"/>
  <path d="M3 43 C30 51 60 51 86 47" stroke="#0e1a28" stroke-width="1.5" fill="none"/>
  ${[[18, 30], [30, 25], [44, 22], [26, 36], [40, 32]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.6" fill="#7d9bb4" opacity=".7"/>`).join('')}
  <circle cx="64" cy="40" r="2.6" fill="#0a131d"/><circle cx="64.6" cy="39.4" r=".8" fill="${C.ink}"/>
  <path d="M112 64 C120 98 142 124 172 132 C166 112 146 86 136 66 Z" fill="#3e5f7c" stroke="${C.lilac}" stroke-opacity=".4"/>
  <path d="M220 12 C232 6 242 6 246 14 L238 16 Z" fill="#2d4864"/>
  <g>
    <path d="M350 32 L374 6 C379 1 386 3 383 11 L364 39 L386 66 C389 74 381 76 376 71 L350 46 Z"
          fill="#2a4560" stroke="${C.lilac}" stroke-opacity=".45"/>
    <animateTransform attributeName="transform" type="rotate" values="-7 350 39;7 350 39;-7 350 39" dur="3.4s" repeatCount="indefinite"/>
  </g>
</g>`;
}

function jelly(x, y, s, col, delay = 0, id = 'gw') {
  const tent = (dx, len, phase) => {
    const a = `M${dx} 2 C${dx - 6} ${len * 0.35} ${dx + 6} ${len * 0.65} ${dx} ${len}`;
    const b = `M${dx} 2 C${dx + 6} ${len * 0.35} ${dx - 6} ${len * 0.65} ${dx + 2} ${len}`;
    return `<path d="${a}" stroke="${col}" stroke-opacity=".55" fill="none" stroke-width="1.2">
      <animate attributeName="d" values="${a};${b};${a}" dur="3s" begin="${phase}s" repeatCount="indefinite"/></path>`;
  };
  return `
<g transform="translate(${x} ${y}) scale(${s})">
  <animateTransform attributeName="transform" type="translate" additive="sum" values="0 0;0 -10;0 0" dur="6s" begin="${delay}s" repeatCount="indefinite"/>
  ${[-12, -5, 2, 9, 14].map((dx, i) => tent(dx, 46 + (i % 3) * 10, i * 0.4 + delay)).join('')}
  <g filter="url(#${id})">
    <path d="M-20 0 C-20 -28 20 -28 20 0 C14 4 7 -1 0 3 C-7 -1 -14 4 -20 0 Z" fill="${col}" fill-opacity=".35" stroke="${col}" stroke-width="1.2">
      <animateTransform attributeName="transform" type="scale" values="1 1;1.08 .9;1 1" dur="2.2s" begin="${delay}s" repeatCount="indefinite"/>
    </path>
    <path d="M-10 -6 C-10 -18 10 -18 10 -6" stroke="${C.ink}" stroke-opacity=".5" fill="none"/>
  </g>
</g>`;
}

/* ------------------------------------------------------------ superfície */
function header() {
  const W = 1200, H = 660, SEA = 268;
  const r = rng(7);
  let stars = '';
  for (let i = 0; i < 120; i++) {
    const x = f1(r() * W), y = f1(r() * (SEA - 20));
    if (x < 720 && y > 50 && y < 236) continue; // nada atrás do nome
    if (x > 860 && x < 1080 && y > 170) continue; // nem atrás dos sóis
    const d = f1(2 + r() * 4);
    stars += `<circle cx="${x}" cy="${y}" r="${f1(0.4 + r() * 1.1)}" fill="${r() > 0.85 ? C.lilac : C.ink}" opacity=".7">
      <animate attributeName="opacity" values=".15;.9;.15" dur="${d}s" begin="${f1(r() * 4)}s" repeatCount="indefinite"/></circle>`;
  }
  const wave = (y, amp, col, op, dur, w = 2) => {
    let d = `M-120 ${y}`;
    for (let x = -120; x <= W + 120; x += 80) d += ` Q${x + 40} ${y - amp} ${x + 80} ${y}`;
    return `<path d="${d}" fill="none" stroke="${col}" stroke-opacity="${op}" stroke-width="${w}">
      <animateTransform attributeName="transform" type="translate" values="0 0;-80 0" dur="${dur}s" repeatCount="indefinite"/></path>`;
  };
  // espectrograma: o canto da baleia
  const sx = 650, sy = 480, bars = 24;
  let spec = '';
  for (let i = 0; i < bars; i++) {
    const hs = Array.from({ length: 6 }, () => f1(6 + r() * 70));
    hs.push(hs[0]);
    const col = i < bars / 2 ? C.lilac : C.cyan;
    spec += `<rect x="${sx + i * 8}" width="5" rx="1.5" fill="${col}" opacity=".85" y="${sy - hs[0]}" height="${hs[0]}">
      <animate attributeName="height" values="${hs.join(';')}" dur="2.6s" repeatCount="indefinite"/>
      <animate attributeName="y" values="${hs.map((h) => f1(sy - h)).join(';')}" dur="2.6s" repeatCount="indefinite"/></rect>`;
  }
  // rede neural que escuta o espectrograma
  const layers = [4, 6, 6, 3], nx0 = 890, nx1 = 1140, ny = 450;
  const nodes = layers.map((n, li) => Array.from({ length: n }, (_, k) => [
    f1(nx0 + (li * (nx1 - nx0)) / (layers.length - 1)), f1(ny - ((n - 1) * 30) / 2 + k * 30),
  ]));
  let net = '';
  for (let li = 0; li < layers.length - 1; li++)
    for (const a of nodes[li]) for (const b of nodes[li + 1])
      net += `<path d="M${a[0]} ${a[1]} L${b[0]} ${b[1]}" stroke="${C.cyan}" stroke-opacity=".2"/>`;
  for (let li = 0; li < layers.length - 1; li++)
    nodes[li].forEach((a, k) => {
      const b = nodes[li + 1][(k * 2) % nodes[li + 1].length];
      net += `<path d="M${a[0]} ${a[1]} L${b[0]} ${b[1]}" stroke="${C.pink}" stroke-width="1.4" class="flow" style="animation-delay:${li * 0.4}s"/>`;
    });
  nodes.forEach((layer, li) => layer.forEach(([x, y], k) => {
    const col = li === layers.length - 1 ? C.pink : C.cyan;
    net += `<circle cx="${x}" cy="${y}" r="5" fill="#0a1622" stroke="${col}" stroke-width="1.5">
      <animate attributeName="fill" values="#0a1622;${col};#0a1622" dur="2.4s" begin="${f1(li * 0.45 + k * 0.08)}s" repeatCount="indefinite"/></circle>`;
  }));
  const rays = [[150, 40], [330, 70], [560, 55], [780, 80]].map(([x, w], i) => `
    <path d="M${x} ${SEA} L${x + w} ${SEA} L${x + w * 2.6 + 90} ${H} L${x + 40} ${H} Z" fill="url(#raio)">
      <animate attributeName="opacity" values=".35;.8;.35" dur="${6 + i}s" repeatCount="indefinite"/></path>`).join('');

  return `
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Isabela Duarte. Desenvolvedora full stack: cibersegurança, IA e tecnologia para a vida. Uma baleia nada sob dois sóis e o canto dela vira uma rede neural.">
${style}
<defs>
  <linearGradient id="ceu" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#03060d"/><stop offset=".65" stop-color="#0c1426"/><stop offset="1" stop-color="#2a1a35"/>
  </linearGradient>
  <radialGradient id="poente" cx="80%" cy="100%" r="45%">
    <stop offset="0" stop-color="${C.pink}" stop-opacity=".45"/><stop offset=".5" stop-color="${C.lilac}" stop-opacity=".12"/><stop offset="1" stop-color="${C.lilac}" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="mar" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#0d3149"/><stop offset=".45" stop-color="#081c2d"/><stop offset="1" stop-color="#05070f"/>
  </linearGradient>
  <radialGradient id="fundo" cx="85%" cy="100%" r="50%">
    <stop offset="0" stop-color="${C.lilac}" stop-opacity=".18"/><stop offset="1" stop-color="${C.lilac}" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="raio" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#bfe8ff" stop-opacity=".10"/><stop offset="1" stop-color="#bfe8ff" stop-opacity="0"/>
  </linearGradient>
  <radialGradient id="halo"><stop offset="0" stop-color="${C.sun}" stop-opacity=".55"/><stop offset="1" stop-color="${C.sun}" stop-opacity="0"/></radialGradient>
  <clipPath id="agua"><rect y="${SEA + 6}" width="${W}" height="${H - SEA}"/></clipPath>
  <clipPath id="acima"><rect width="${W}" height="${SEA}"/></clipPath>
  <clipPath id="tudo"><rect width="${W}" height="${H}" rx="18"/></clipPath>
  ${glowFilter('gw', 3)}${glowFilter('gs', 6)}
</defs>
<g clip-path="url(#tudo)">
<rect width="${W}" height="${SEA}" fill="url(#ceu)"/>
<rect width="${W}" height="${SEA}" fill="url(#poente)"/>
${stars}
<g clip-path="url(#acima)">
  <circle cx="955" cy="${SEA - 6}" r="90" fill="url(#halo)"/>
  <circle cx="940" cy="${SEA - 14}" r="27" fill="${C.sun}" filter="url(#gs)"><animate attributeName="cy" values="${SEA - 14};${SEA - 4};${SEA - 14}" dur="20s" repeatCount="indefinite"/></circle>
  <circle cx="1003" cy="${SEA - 34}" r="15" fill="${C.pink}" filter="url(#gs)"><animate attributeName="cy" values="${SEA - 34};${SEA - 20};${SEA - 34}" dur="20s" repeatCount="indefinite"/></circle>
</g>

<g class="in" style="animation-delay:.2s">
  <text x="56" y="92" class="mono" font-size="14" fill="${C.cyan}" letter-spacing="2">WELCOME TO ISABELA'S UNIVERSE <tspan fill="${C.dim}">· MAY THE CODE BE WITH YOU</tspan></text>
</g>
<g class="in" style="animation-delay:.5s">
  <text x="52" y="160" class="sans" font-size="70" font-weight="700" fill="${C.ink}" letter-spacing="-1.5">Isabela Duarte</text>
</g>
<g class="in" style="animation-delay:.9s">
  <text x="56" y="200" class="sans" font-size="22" fill="${C.soft}">Desenvolvedora full stack · <tspan fill="${C.g}">cibersegurança</tspan> · <tspan fill="${C.cyan}">IA</tspan> · <tspan fill="${C.pink}">tecnologia para a vida</tspan></text>
</g>

<rect y="${SEA}" width="${W}" height="${H - SEA}" fill="url(#mar)"/>
<rect y="${SEA}" width="${W}" height="${H - SEA}" fill="url(#fundo)"/>
${rays}
${[0, 1, 2, 3].map((i) => `<path d="M${905 + i * 6} ${SEA + 8 + i * 9} H${1010 - i * 8}" stroke="${C.sun}" stroke-opacity="${0.5 - i * 0.1}" stroke-width="2"><animate attributeName="stroke-opacity" values="${0.5 - i * 0.1};.08;${0.5 - i * 0.1}" dur="${2 + i * 0.6}s" repeatCount="indefinite"/></path>`).join('')}
${wave(SEA, 5, '#9fd6f0', 0.8, 5, 2)}${wave(SEA + 8, 4, '#9fd6f0', 0.25, 7, 1.5)}

${particles(r, 70, [0, SEA + 20, W, H - SEA - 20], [C.cyan, C.lilac, C.pink, C.ink], 50)}

${[[SEA, '0 m'], [SEA + 110, '50 m'], [SEA + 220, '120 m'], [SEA + 330, '200 m']].map(([y, t]) => `<path d="M20 ${y} H34" stroke="${C.dim}"/><text x="40" y="${y + 4}" class="mono" font-size="11" fill="${C.dim}">${t}</text>`).join('')}

<g>
  <animateTransform attributeName="transform" type="translate" values="0 0;24 -10;0 0" dur="12s" repeatCount="indefinite"/>
  <g transform="translate(590 350) scale(1.15)">${whale('b')}</g>
</g>
${[0, 1, 2].map((i) => `<path d="M606 366 q22 -30 0 -60" fill="none" stroke="${C.lilac}" stroke-width="2" opacity="0" transform="translate(0 30)">
  <animate attributeName="opacity" values="0;.8;0" dur="3s" begin="${i}s" repeatCount="indefinite"/>
  <animateTransform attributeName="transform" type="translate" values="0 30;34 30" dur="3s" begin="${i}s" repeatCount="indefinite"/></path>`).join('')}
${spec}
<text x="${sx}" y="${sy + 22}" class="mono" font-size="11" fill="${C.lilac}">canto · 20 Hz – 4 kHz</text>
${net}
<text x="${nx0 - 6}" y="${ny + 112}" class="mono" font-size="11" fill="${C.cyan}">rede neural escutando</text>

${jelly(1110, 600, 0.9, C.pink, 0)}${jelly(1045, 628, 0.6, C.lilac, 1.5)}${jelly(110, 590, 0.7, C.lilac, 0.8)}
</g>
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="18" fill="none" stroke="${C.line}"/>
</svg>`;
}

/* ------------------------------------------------------------ faixas de profundidade */
function banner(file, { depth, zone, title, top, bottom, accent, kind, seed, cmd }) {
  const W = 1200, H = 120, r = rng(seed);
  let deco = '';
  if (kind === 'luz') {
    deco = [0, 1, 2, 3].map((i) => `<path d="M${820 + i * 90} 0 L${860 + i * 90} 0 L${900 + i * 90} ${H} L${850 + i * 90} ${H} Z" fill="#cdefff" opacity=".05"><animate attributeName="opacity" values=".03;.1;.03" dur="${4 + i}s" repeatCount="indefinite"/></path>`).join('')
      + Array.from({ length: 14 }, () => {
        const x = f1(800 + r() * 380), d = f1(r() * 4), dur = f1(3 + r() * 3), rad = f1(1.5 + r() * 3.5);
        return `<circle cx="${x}" cy="${H + 8}" r="${rad}" fill="none" stroke="#cdefff" stroke-opacity=".6"><animate attributeName="cy" values="${H + 8};-8" dur="${dur}s" begin="${d}s" repeatCount="indefinite"/></circle>`;
      }).join('');
  } else if (kind === 'crepusculo') {
    const fish = (x, y, s) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 0 C6 -5 16 -5 22 0 C16 5 6 5 0 0 Z M22 0 L30 -5 L30 5 Z" fill="${C.cyan}" fill-opacity=".55"/>`;
    deco = `<g><animateTransform attributeName="transform" type="translate" values="420 0;-40 0" dur="16s" repeatCount="indefinite"/>
      ${Array.from({ length: 16 }, () => fish(f1(760 + r() * 160), f1(22 + r() * 76), f1(0.5 + r() * 0.5))).join('')}</g>`;
  } else if (kind === 'meia-noite') {
    deco = particles(r, 40, [780, 10, 410, 100], [C.cyan, C.lilac, C.pink], 18) + jelly(1120, 62, 0.75, C.lilac, 0, 'gb');
  } else {
    deco = `<path d="M1040 86 C1050 54 1090 46 1110 58" stroke="#3a2d4d" stroke-width="2" fill="none"/>
      <circle cx="1110" cy="62" r="26" fill="url(#isca)"><animate attributeName="r" values="18;30;18" dur="2.6s" repeatCount="indefinite"/></circle>
      <circle cx="1110" cy="62" r="5" fill="${C.pink}" filter="url(#gb)"/>`
      + particles(r, 30, [780, 10, 420, 100], ['#c9bfe0', C.lilac], 14);
  }
  save(file, `
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(`${depth}, ${zone}: ${title}`)}">
${style}
<defs>
  <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient>
  <radialGradient id="isca"><stop offset="0" stop-color="${C.pink}" stop-opacity=".55"/><stop offset="1" stop-color="${C.pink}" stop-opacity="0"/></radialGradient>
  <clipPath id="c"><rect width="${W}" height="${H}" rx="14"/></clipPath>
  ${glowFilter('gb', 3)}
</defs>
<g clip-path="url(#c)">
  <rect width="${W}" height="${H}" fill="url(#bg)"/>
  ${deco}
  <path d="M36 28 V92" stroke="${accent}" stroke-width="2"/>
  <text x="54" y="46" class="mono" font-size="13" letter-spacing="2" fill="${accent}">${esc(depth)} · ${esc(zone.toUpperCase())}</text>
  <text x="53" y="86" class="sans" font-size="34" font-weight="700" fill="${C.ink}">${esc(title)}</text>
  ${cmd ? `<text x="${53 + Math.ceil(title.length * 34 * 0.56) + 24}" y="84" class="mono" font-size="13" fill="${C.dim}"><tspan fill="${C.g}">$</tspan> ${esc(cmd)}</text><rect x="${53 + Math.ceil(title.length * 34 * 0.56) + 32 + Math.ceil((cmd.length + 1) * 7.8)}" y="72" width="7" height="14" fill="${C.g}" class="blink"/>` : ""}
</g>
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="14" fill="none" stroke="${C.line}"/>
</svg>`);
}

/* ------------------------------------------------------------ monitor de sinais vitais */
function monitor() {
  const W = 1200, H = 330;
  const rows = [
    { lab: 'ECG II', col: C.g, val: '170', unit: 'testes automatizados', sub: 'xUnit · Vitest · JUnit', beat: 200, dur: 1.1,
      d: (x) => `L${x + 40} 0 Q${x + 48} -8 ${x + 56} 0 L${x + 70} 0 L${x + 76} 8 L${x + 84} -40 L${x + 92} 16 L${x + 98} 0 L${x + 120} 0 Q${x + 135} -12 ${x + 150} 0 L${x + 200} 0` },
    { lab: 'PLETH', col: C.pink, val: '13 → 0', unit: 'vulnerabilidades', sub: 'achadas no pentest e fechadas', beat: 200, dur: 1.1,
      d: (x) => `C${x + 30} 0 ${x + 40} -30 ${x + 70} -30 C${x + 95} -30 ${x + 100} -8 ${x + 115} -10 C${x + 130} -12 ${x + 140} 0 ${x + 200} 0` },
    { lab: 'RESP', col: C.lilac, val: '100%', unit: 'das regras cobertas', sub: 'cada bug corrigido ganha teste', beat: 400, dur: 4,
      d: (x) => `C${x + 100} -26 ${x + 100} -26 ${x + 200} 0 C${x + 300} 26 ${x + 300} 26 ${x + 400} 0` },
  ];
  const tx0 = 30, tx1 = 600;
  let traces = '';
  rows.forEach((rw, i) => {
    const y0 = 66 + i * 86, base = y0 + 46;
    let d = `M0 0`;
    for (let x = 0; x < 1800; x += rw.beat) d += ' ' + rw.d(x);
    traces += `
    <text x="${tx0}" y="${y0 + 4}" class="mono" font-size="11" fill="${rw.col}">${rw.lab}</text>
    <g clip-path="url(#trilha)"><g transform="translate(${tx0} ${base})">
      <path d="${d}" fill="none" stroke="${rw.col}" stroke-width="2" filter="url(#gm)">
        <animateTransform attributeName="transform" type="translate" values="0 0;${-rw.beat} 0" dur="${rw.dur}s" repeatCount="indefinite"/></path>
    </g></g>
    <text x="640" y="${y0 + 40}" class="sans" font-size="42" font-weight="700" fill="${rw.col}">${esc(rw.val)}</text>
    <text x="640" y="${y0 + 62}" class="sans" font-size="15" fill="${C.ink}">${esc(rw.unit)}</text>
    <text x="640" y="${y0 + 78}" class="mono" font-size="11" fill="${C.dim}">${esc(rw.sub)}</text>
    ${i < 2 ? `<path d="M${tx0} ${y0 + 76} H600" stroke="${C.line}" stroke-dasharray="2 5"/>` : ''}`;
  });
  // hélice de DNA com bases em binário
  const cx = 990, n = 14, top = 78, gap = 14, A = 46, steps = 13;
  let dna = '';
  for (let i = 0; i < n; i++) {
    const y = top + i * gap, ph = i * 0.5;
    const xs = (sgn) => Array.from({ length: steps }, (_, k) => f1(cx + sgn * A * Math.sin(ph + (k / (steps - 1)) * 2 * Math.PI))).join(';');
    const rs = (sgn) => Array.from({ length: steps }, (_, k) => f1(3 + sgn * 1.6 * Math.cos(ph + (k / (steps - 1)) * 2 * Math.PI))).join(';');
    const bit = i % 3 === 0 ? 0 : 1;
    dna += `
    <line y1="${y}" y2="${y}" stroke="${C.lilac}" stroke-opacity=".35" x1="${cx}" x2="${cx}">
      <animate attributeName="x1" values="${xs(1)}" dur="4s" repeatCount="indefinite"/>
      <animate attributeName="x2" values="${xs(-1)}" dur="4s" repeatCount="indefinite"/></line>
    <circle cy="${y}" cx="${cx}" r="3" fill="${C.g}"><animate attributeName="cx" values="${xs(1)}" dur="4s" repeatCount="indefinite"/><animate attributeName="r" values="${rs(1)}" dur="4s" repeatCount="indefinite"/></circle>
    <circle cy="${y}" cx="${cx}" r="3" fill="${C.pink}"><animate attributeName="cx" values="${xs(-1)}" dur="4s" repeatCount="indefinite"/><animate attributeName="r" values="${rs(-1)}" dur="4s" repeatCount="indefinite"/></circle>
    <text x="${cx + 74}" y="${y + 4}" class="mono" font-size="10" fill="${C.dim}">${bit}${1 - bit}${bit}${bit}</text>`;
  }
  return `
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Sinais vitais: 170 testes automatizados, 13 vulnerabilidades encontradas e fechadas, 100% das regras cobertas, 2 livros publicados">
${style}
<defs><clipPath id="trilha"><rect x="${tx0}" y="40" width="${tx1 - tx0}" height="280"/></clipPath>${glowFilter('gm', 2)}</defs>
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="14" fill="#04080c" stroke="${C.line}"/>
<path d="M1 36 H${W - 1}" stroke="${C.line}"/>
<text x="30" y="23" class="mono" font-size="12" fill="${C.dim}">MONITOR · leito 01 · paciente: código em produção</text>
<circle cx="${W - 100}" cy="19" r="4" fill="${C.pink}" class="blink"/><text x="${W - 30}" y="23" text-anchor="end" class="mono" font-size="12" fill="${C.pink}">AO VIVO</text>
${traces}
<path d="M860 50 V310" stroke="${C.line}"/>
<text x="884" y="62" class="mono" font-size="11" fill="${C.cyan}">SEQ · DNA</text>
${dna}
<text x="884" y="${top + n * gap + 22}" class="sans" font-size="15" fill="${C.ink}"><tspan fill="${C.sun}" font-weight="700" font-size="24">2</tspan>  livros publicados</text>
</svg>`;
}

/* ------------------------------------------------------------ espécimes (projetos) */
function specimen(file, o) {
  const W = 600, H = 360, PW = 228, r = rng(o.seed);
  let y = 146, rowsSvg = '';
  for (const [k, v] of o.rows) {
    const lines = [].concat(v);
    rowsSvg += `<text x="252" y="${y}" class="mono" font-size="11" fill="${C.dim}">${esc(k)}</text>`;
    lines.forEach((l, j) => { rowsSvg += `<text x="252" y="${y + 18 + j * 18}" class="sans" font-size="14" fill="${C.soft}">${esc(l)}</text>`; });
    y += 18 + lines.length * 18 + 12;
  }
  save(file, `
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(`${o.title} (${o.latin}): ${o.rows.map(([k, v]) => `${k}: ${[].concat(v).join(' ')}`).join('; ')}`)}">
${style}
<defs>
  <linearGradient id="agua" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${o.top}"/><stop offset="1" stop-color="#04060c"/></linearGradient>
  <radialGradient id="luz"><stop offset="0" stop-color="${o.accent}" stop-opacity=".6"/><stop offset="1" stop-color="${o.accent}" stop-opacity="0"/></radialGradient>
  <clipPath id="painel"><rect x="1" y="1" width="${PW}" height="${H - 2}" rx="13"/></clipPath>
  ${glowFilter('gw', 3)}
</defs>
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="14" fill="#070c14" stroke="${C.line}"/>
<g clip-path="url(#painel)">
  <rect width="${PW + 2}" height="${H}" fill="url(#agua)"/>
  ${particles(r, 26, [0, 0, PW, H], [o.accent, C.ink, C.lilac], 20)}
  ${o.art}
  <text x="16" y="${H - 14}" class="mono" font-size="10" fill="${C.dim}">profundidade ${esc(o.depth)}</text>
</g>
<path d="M${PW + 1} 1 V${H - 1}" stroke="${C.line}"/>
<text x="252" y="40" class="mono" font-size="11" letter-spacing="1.5" fill="${o.accent}">ESPÉCIME ${o.num}</text>
<text x="576" y="40" text-anchor="end" class="mono" font-size="11" fill="${C.dim}">abrir ↗</text>
<text x="251" y="80" class="sans" font-size="30" font-weight="700" fill="${C.ink}">${esc(o.title)}</text>
<text x="252" y="104" class="serif" font-style="italic" font-size="15" fill="${o.accent}">${esc(o.latin)}</text>
<path d="M252 120 H576" stroke="${C.line}"/>
${rowsSvg}
${chips(o.stack.map((s) => [s, o.accent]), 252, H - 70, 580, 11)}
</svg>`);
}

function artWhale() {
  return `
<g transform="translate(24 120) scale(.5)">
  <animateTransform attributeName="transform" type="translate" additive="sum" values="0 0;0 -14;0 0" dur="6s" repeatCount="indefinite"/>
  ${whale('w', 352)}
</g>`
  + [0, 1, 2].map((i) => `<circle cx="198" cy="140" r="4" fill="none" stroke="${C.cyan}"><animate attributeName="r" values="4;60" dur="3s" begin="${i}s" repeatCount="indefinite"/><animate attributeName="opacity" values=".8;0" dur="3s" begin="${i}s" repeatCount="indefinite"/></circle>`).join('')
  + Array.from({ length: 19 }, (_, i) => {
    const h = [10, 24, 40, 18, 52, 30, 14, 44, 28, 60, 22, 36, 12, 48, 26, 38, 16, 30, 20][i];
    const dur = f1(1.4 + (i % 5) * 0.3);
    return `<rect x="${18 + i * 10}" y="${300 - h}" width="6" height="${h}" rx="1.5" fill="${i % 2 ? C.cyan : C.lilac}" opacity=".8">
      <animate attributeName="height" values="${h};${f1(h * 0.35)};${h}" dur="${dur}s" repeatCount="indefinite"/>
      <animate attributeName="y" values="${300 - h};${f1(300 - h * 0.35)};${300 - h}" dur="${dur}s" repeatCount="indefinite"/></rect>`;
  }).join('')
  + `<text x="16" y="318" class="mono" font-size="9.5" fill="${C.cyan}">hidrofone · espectrograma</text>`;
}

function artAngler() {
  const teethUp = [146, 154, 162, 170].map((x) => `<path d="M${x} 176 l3 9 l3 -9 Z" fill="${C.ink}"/>`).join('');
  const teethDn = [140, 148, 156, 164].map((x) => `<path d="M${x} 198 l3 -10 l3 10 Z" fill="${C.ink}"/>`).join('');
  return `
<g>
  <animateTransform attributeName="transform" type="translate" values="0 0;0 -6;0 0" dur="5s" repeatCount="indefinite"/>
  <path d="M120 142 C122 96 168 84 186 112" stroke="#4a3a5e" stroke-width="2.5" fill="none"/>
  <circle cx="186" cy="118" r="40" fill="url(#luz)"><animate attributeName="r" values="26;44;26" dur="2.4s" repeatCount="indefinite"/></circle>
  <circle cx="186" cy="118" r="6" fill="${C.pink}" filter="url(#gw)"><animate attributeName="opacity" values="1;.55;1" dur="2.4s" repeatCount="indefinite"/></circle>
  <path d="M46 196 L10 166 L18 198 L10 232 L46 206 Z" fill="#1c1428" stroke="${C.lilac}" stroke-opacity=".5"/>
  <path d="M42 200 C42 150 110 128 162 158 L180 172 C166 182 152 186 140 187 C154 192 168 200 176 214 C142 240 80 240 55 222 C46 215 42 208 42 200 Z" fill="#1c1428" stroke="${C.lilac}" stroke-opacity=".6" stroke-width="1.3"/>
  ${teethUp}${teethDn}
  <circle cx="126" cy="166" r="7" fill="#0b0712" stroke="${C.pink}" stroke-width="1.5"/><circle cx="128" cy="164" r="2" fill="${C.pink}"/>
  <path d="M92 226 C96 246 112 252 120 240 Z" fill="#2a1e3a"/>
  <path d="M70 160 C80 150 96 146 108 148" stroke="${C.lilac}" stroke-opacity=".3" fill="none"/>
</g>
<g opacity="0">
  <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.2;.8;1" dur="5s" repeatCount="indefinite"/>
  <animateTransform attributeName="transform" type="translate" values="40 0;-6 0" dur="5s" repeatCount="indefinite"/>
  <path d="M200 92 C206 86 218 86 224 92 C218 98 206 98 200 92 Z M224 92 L232 86 L232 98 Z" fill="${C.soft}"/>
  <text x="164" y="78" class="mono" font-size="9" fill="${C.pink}">intruso</text>
</g>
<text x="16" y="290" class="mono" font-size="9.5" fill="${C.pink}">alerta: força bruta ssh</text>
<text x="16" y="305" class="mono" font-size="9.5" fill="${C.g}">resposta: IP bloqueado</text>`;
}

function artJelly() {
  const cx = 114, by = 108;
  const ends = [[30, 230, 'IP'], [64, 270, 'URL'], [104, 292, 'hash'], [146, 270, 'T1566'], [178, 232, 'CVE'], [120, 214, 'ASN']];
  const tent = ends.map(([x, y, l], i) => {
    const sx = cx - 30 + i * 12;
    const a = `M${sx} ${by + 6} C${sx - 10} ${by + 60} ${x + 14} ${y - 60} ${x} ${y}`;
    const b = `M${sx} ${by + 6} C${sx + 12} ${by + 60} ${x - 12} ${y - 60} ${x} ${y}`;
    return `<path d="${a}" fill="none" stroke="${C.sun}" stroke-opacity=".45" stroke-width="1.3"><animate attributeName="d" values="${a};${b};${a}" dur="${3 + i * 0.3}s" repeatCount="indefinite"/></path>
      <circle cx="${x}" cy="${y}" r="4.5" fill="#0b0f18" stroke="${C.sun}" stroke-width="1.5"><animate attributeName="fill" values="#0b0f18;${C.sun};#0b0f18" dur="3s" begin="${i * 0.5}s" repeatCount="indefinite"/></circle>
      <text x="${x + 7}" y="${y + 4}" class="mono" font-size="9.5" fill="${C.sun}">${l}</text>`;
  }).join('');
  return `
<g><animateTransform attributeName="transform" type="translate" values="0 0;0 -6;0 0" dur="6s" repeatCount="indefinite"/>
${tent}
<g filter="url(#gw)">
  <path d="M${cx - 54} ${by} C${cx - 54} ${by - 76} ${cx + 54} ${by - 76} ${cx + 54} ${by} C${cx + 36} ${by + 10} ${cx + 18} ${by - 2} ${cx} ${by + 8} C${cx - 18} ${by - 2} ${cx - 36} ${by + 10} ${cx - 54} ${by} Z"
        fill="${C.sun}" fill-opacity=".18" stroke="${C.sun}" stroke-width="1.4"/>
  <path d="M${cx - 30} ${by - 14} C${cx - 30} ${by - 50} ${cx + 30} ${by - 50} ${cx + 30} ${by - 14}" stroke="${C.pink}" stroke-opacity=".7" fill="none"/>
  <circle cx="${cx}" cy="${by - 28}" r="9" fill="${C.pink}" fill-opacity=".35"><animate attributeName="r" values="7;11;7" dur="2.4s" repeatCount="indefinite"/></circle>
</g></g>
<text x="16" y="322" class="mono" font-size="9.5" fill="${C.sun}">risco 78/100 · explicado</text>`;
}

function artNautilus() {
  const cx = 100, cy = 178, a = 2.4, b = 0.3;
  const R = (t) => a * Math.exp(b * t);
  const P = (t, rr) => [f1(cx + rr * Math.cos(t)), f1(cy + rr * Math.sin(t))];
  const chambers = [];
  const N = 14, t0 = 2 * Math.PI, t1 = 4 * Math.PI;
  for (let k = 0; k < N; k++) {
    const ta = t0 + (k * (t1 - t0)) / N, tb = t0 + ((k + 1) * (t1 - t0)) / N;
    const outer = [], inner = [];
    for (let j = 0; j <= 6; j++) {
      const t = ta + ((tb - ta) * j) / 6;
      outer.push(P(t, R(t)));
      inner.push(P(t, R(t - 2 * Math.PI)));
    }
    const pts = [...outer, ...inner.reverse()].map((p) => p.join(' ')).join(' L');
    chambers.push(`<path d="M${pts} Z" fill="${C.g}" fill-opacity=".12" stroke="${C.g}" stroke-opacity=".7" stroke-width="1.1">
      <animate attributeName="fill-opacity" values=".12;.55;.12" dur="4.2s" begin="${f1(k * 0.3)}s" repeatCount="indefinite"/></path>`);
  }
  let inner = '';
  for (let t = 0; t <= t0; t += 0.2) inner += (inner ? ' L' : 'M') + P(t, R(t)).join(' ');
  const [ex, ey] = P(t1, R(t1));
  const tents = [0, 1, 2, 3, 4].map((i) => {
    const y = ey - 26 + i * 10;
    const d1 = `M${ex - 6} ${y} C${ex + 14} ${y - 6} ${ex + 22} ${y + 10} ${ex + 34} ${y + 2}`;
    const d2 = `M${ex - 6} ${y} C${ex + 14} ${y + 6} ${ex + 22} ${y - 8} ${ex + 34} ${y - 2}`;
    return `<path d="${d1}" stroke="${C.soft}" stroke-opacity=".55" fill="none" stroke-width="1.6"><animate attributeName="d" values="${d1};${d2};${d1}" dur="${2 + i * 0.3}s" repeatCount="indefinite"/></path>`;
  }).join('');
  return `
<g><animateTransform attributeName="transform" type="translate" values="0 0;0 -6;0 0" dur="5.5s" repeatCount="indefinite"/>
  ${tents}
  <path d="M${Array.from({ length: 41 }, (_, j) => { const t = t0 + (j / 40) * (t1 - t0); return P(t, R(t)).join(' '); }).join(' L')} Z" fill="#0e2a22"/>
  ${chambers.join('')}
  <path d="${inner}" stroke="${C.g}" stroke-opacity=".6" fill="none"/>
</g>
${['API1 BOLA', 'API3 mass assignment', 'API5 BFLA', 'JWT alg=none'].map((t, i) => `<g opacity="0"><animate attributeName="opacity" values="0;1;1;0;0" keyTimes="0;.03;.22;.25;1" dur="8s" begin="${i * 2}s" repeatCount="indefinite"/><text x="16" y="300" class="mono" font-size="9.5" fill="${C.pink}">bloqueado: ${t}</text></g>`).join('')}`;
}

/* ------------------------------------------------------------ stack */
function stack() {
  const W = 1200;
  const rows = [
    ['back-end', ['C#', '.NET 10', 'ASP.NET Core', 'EF Core', 'Java', 'Spring Boot', 'Spring Security', 'Python · FastAPI'], C.g],
    ['front-end', ['Angular', 'TypeScript', 'signals · OnPush', 'SCSS', 'Leaflet', 'Canvas'], C.pink],
    ['dados', ['PostgreSQL', 'PostGIS', 'MySQL', 'migrations', 'IndexedDB'], C.cyan],
    ['segurança', ['OWASP API Top 10', 'pentest web', 'JWT', 'CSP', 'rate limit', 'MITRE ATT&CK', 'Sigma', 'Wazuh', 'ZAP'], C.lilac],
    ['cloud · devops', ['Docker', 'GitHub Actions', 'nginx', 'AWS EC2 · S3 · Lambda', 'Step Functions', 'CloudFormation'], C.sun],
    ['qualidade', ['xUnit', 'Vitest', 'JUnit', 'pytest', 'Clean Architecture', 'SOLID', 'PRs com CI'], C.soft],
  ];
  const H = 36 + rows.length * 50;
  return `
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc('Stack: ' + rows.map((r) => r[1].join(', ')).join('; '))}">
${style}
<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#060b14"/><stop offset="1" stop-color="#04060b"/></linearGradient></defs>
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="14" fill="url(#bg)" stroke="${C.line}"/>
${rows.map(([label, list, col], i) => {
    const y = 24 + i * 50;
    return `<g class="in" style="animation-delay:${0.15 + i * 0.18}s">
  <circle cx="36" cy="${y + 13}" r="4" fill="${col}"><animate attributeName="opacity" values="1;.3;1" dur="${2 + i * 0.4}s" repeatCount="indefinite"/></circle>
  <text x="50" y="${y + 18}" class="mono" font-size="13" fill="${col}">${label}</text>
  ${chips(list.map((l) => [l, col]), 200, y, W - 24, 13)}
</g>${i < rows.length - 1 ? `<path d="M30 ${y + 40} H${W - 30}" stroke="${C.line}" stroke-dasharray="2 5"/>` : ''}`;
  }).join('\n')}
</svg>`;
}

/* ------------------------------------------------------------ fundo do mar */
function footer() {
  const W = 1200, H = 230, r = rng(42);
  const saber = (x, dir, col, delay) => {
    const len = 330, hx = dir > 0 ? x : x - 70;
    const start = dir > 0 ? x + 70 : x - 70, end = start + dir * len;
    const anim = (y, h, fill, extra = '') => `
    <rect x="${start}" y="${y}" width="0" height="${h}" rx="${h / 2}" fill="${fill}" ${extra}>
      <animate attributeName="width" from="0" to="${len}" begin="${delay}s" dur=".5s" fill="freeze"/>
      ${dir < 0 ? `<animate attributeName="x" from="${start}" to="${end}" begin="${delay}s" dur=".5s" fill="freeze"/>` : ''}
      <animate attributeName="opacity" values="1;.82;1;.9;1" dur=".25s" repeatCount="indefinite"/>
    </rect>`;
    return `
    <rect x="${hx}" y="174" width="70" height="14" rx="3" fill="#8a94a0"/>
    <rect x="${hx + (dir > 0 ? 12 : 50)}" y="171" width="8" height="20" rx="2" fill="#3b4450"/><rect x="${hx + 24}" y="177" width="22" height="3" fill="#3b4450"/>
    ${anim(175, 12, col, 'filter="url(#gs)"')}${anim(178.5, 5, '#ffffff')}`;
  };
  return `
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="May the code be with you. Obrigada pela visita: stay curious, stay encrypted. Dois sabres de luz, verde e lilás, no fundo do mar.">
${style}
<defs>
  <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#04060b"/><stop offset="1" stop-color="#0d0714"/></linearGradient>
  <clipPath id="c"><rect width="${W}" height="${H}" rx="14"/></clipPath>
  ${glowFilter('gs', 5)}
</defs>
<g clip-path="url(#c)">
  <rect width="${W}" height="${H}" fill="url(#bg)"/>
  ${particles(r, 50, [0, 0, W, 150], ['#c9bfe0', C.lilac, C.cyan], 16)}
  <text x="${W / 2}" y="78" text-anchor="middle" class="mono" font-size="26" fill="${C.ink}">May the code be with you.</text>
  <text x="${W / 2}" y="110" text-anchor="middle" class="mono" font-size="13" fill="${C.dim}">Obrigada pela visita · Thanks for visiting · Stay curious, stay encrypted.</text>
  ${saber(150, 1, C.g, 0.6)}${saber(1050, -1, C.lilac, 1.0)}
  <path d="M0 214 C150 200 260 222 420 210 C600 198 720 224 900 208 C1020 198 1120 214 1200 206 V230 H0 Z" fill="#120b1c"/>
</g>
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="14" fill="none" stroke="${C.line}"/>
</svg>`;
}

/* ------------------------------------------------------------ abertura: espaço em cima, mar embaixo */
function abertura() {
  const W = 1200, H = 1010, SEA = 610, r = rng(99);

  // céu estrelado, sem estrela atrás de texto
  let stars = '';
  for (let i = 0; i < 260; i++) {
    const x = f1(r() * W), y = f1(r() * (SEA - 10));
    if (x > 200 && x < 1000 && y > 64 && y < 470) continue; // letreiro
    if (x < 780 && y > 470 && y < 600) continue; // nome
    if (x > 880 && x < 1090 && y > 500) continue; // sóis
    if (y < 64 && x > 280 && x < 920) continue; // frase de abertura
    const d = f1(2 + r() * 4);
    stars += `<circle cx="${x}" cy="${y}" r="${f1(0.4 + r() * 1.2)}" fill="${r() > 0.85 ? C.lilac : C.ink}" opacity=".7">
      <animate attributeName="opacity" values=".15;.95;.15" dur="${d}s" begin="${f1(r() * 4)}s" repeatCount="indefinite"/></circle>`;
  }
  const shooting = [[60, 120, 0], [1010, 90, 3.5], [1080, 380, 7]].map(([x, y, d]) => `
    <path d="M${x} ${y} l70 22" stroke="${C.ink}" stroke-width="1.5" stroke-linecap="round" opacity="0">
      <animate attributeName="opacity" values="0;.9;0;0" keyTimes="0;.04;.1;1" dur="10s" begin="${d}s" repeatCount="indefinite"/>
      <animateTransform attributeName="transform" type="translate" values="0 0;90 28;90 28" keyTimes="0;.1;1" dur="10s" begin="${d}s" repeatCount="indefinite"/></path>`).join('');

  // letreiro em 3D, como na abertura dos filmes: um bloco só, inclinado para trás
  const FONTE = "'Franklin Gothic Medium', 'Franklin Gothic', 'News Gothic MT', 'Libre Franklin', 'Helvetica Neue', Arial, sans-serif";
  const paragrafos = [
    'Numa galáxia de APIs vulneráveis, uma desenvolvedora full stack de Itu estudou o lado sombrio para defender o lado da luz: Hackers do Bem, Cisco Ethical Hacker e OWASP.',
    'Em C#/.NET e Angular, levou uma API até a produção com 170 testes automatizados e fechou, uma a uma, as 13 brechas encontradas no pentest.',
    'Agora ergue um SOC, um atlas de ameaças e um escudo para APIs, enquanto aponta um olho para o oceano, onde uma baleia canta em 20 Hz....',
  ];
  const crawl = `
<foreignObject x="0" y="58" width="${W}" height="392">
  <div xmlns="http://www.w3.org/1999/xhtml" class="palco">
    <style>
      .palco{position:relative;width:${W}px;height:392px;overflow:hidden;perspective:340px;perspective-origin:50% 0%;
        -webkit-mask-image:linear-gradient(to bottom,transparent 0,#000 34%,#000 88%,transparent 100%);mask-image:linear-gradient(to bottom,transparent 0,#000 34%,#000 88%,transparent 100%)}
      .crawl{position:absolute;left:50%;bottom:0;width:640px;margin-left:-320px;transform-origin:50% 100%;
        font-family:${FONTE};font-weight:700;color:#feda4a;font-size:31px;line-height:1.38;text-align:justify;
        transform:rotateX(26deg) translateY(100%);animation:sobe 64s linear infinite}
      .crawl .ep{text-align:center;font-size:27px;letter-spacing:.08em;margin:0}
      .crawl .tt{text-align:center;font-size:52px;letter-spacing:.05em;margin:.05em 0 .75em}
      .crawl p{margin:0 0 1.1em}
      @keyframes sobe{from{transform:rotateX(26deg) translateY(100%)}to{transform:rotateX(26deg) translateY(-240%)}}
      @media (prefers-reduced-motion: reduce){.crawl{animation:none;transform:rotateX(26deg) translateY(48%)}}
    </style>
    <div class="crawl">
      <p class="ep">EPISÓDIO XXVI</p>
      <p class="tt">A DESENVOLVEDORA</p>
      ${paragrafos.map((t) => `<p>${esc(t)}</p>`).join('')}
    </div>
  </div>
</foreignObject>`;

  const wave = (y, amp, col, op, dur, w = 2) => {
    let d = `M-120 ${y}`;
    for (let x = -120; x <= W + 120; x += 80) d += ` Q${x + 40} ${y - amp} ${x + 80} ${y}`;
    return `<path d="${d}" fill="none" stroke="${col}" stroke-opacity="${op}" stroke-width="${w}">
      <animateTransform attributeName="transform" type="translate" values="0 0;-80 0" dur="${dur}s" repeatCount="indefinite"/></path>`;
  };

  // canto da baleia -> espectrograma -> rede neural
  const sx = 620, sy = 800;
  let spec = '';
  for (let i = 0; i < 24; i++) {
    const hs = Array.from({ length: 6 }, () => f1(6 + r() * 66)); hs.push(hs[0]);
    spec += `<rect x="${sx + i * 8}" width="5" rx="1.5" fill="${i < 12 ? C.lilac : C.cyan}" opacity=".85" y="${sy - hs[0]}" height="${hs[0]}">
      <animate attributeName="height" values="${hs.join(';')}" dur="2.6s" repeatCount="indefinite"/>
      <animate attributeName="y" values="${hs.map((h) => f1(sy - h)).join(';')}" dur="2.6s" repeatCount="indefinite"/></rect>`;
  }
  const layers = [4, 6, 6, 3], nx0 = 860, nx1 = 1070, ny = 745;
  const nodes = layers.map((k, li) => Array.from({ length: k }, (_, j) => [f1(nx0 + (li * (nx1 - nx0)) / 3), f1(ny - ((k - 1) * 26) / 2 + j * 26)]));
  let net = '';
  for (let li = 0; li < 3; li++) for (const a of nodes[li]) for (const b of nodes[li + 1])
    net += `<path d="M${a[0]} ${a[1]} L${b[0]} ${b[1]}" stroke="${C.cyan}" stroke-opacity=".18"/>`;
  for (let li = 0; li < 3; li++) nodes[li].forEach((a, k) => {
    const b = nodes[li + 1][(k * 2) % nodes[li + 1].length];
    net += `<path d="M${a[0]} ${a[1]} L${b[0]} ${b[1]}" stroke="${C.pink}" stroke-width="1.4" class="flow" style="animation-delay:${li * 0.4}s"/>`;
  });
  nodes.forEach((layer, li) => layer.forEach(([x, y], k) => {
    const col = li === 3 ? C.pink : C.cyan;
    net += `<circle cx="${x}" cy="${y}" r="4.5" fill="#0a1622" stroke="${col}" stroke-width="1.5">
      <animate attributeName="fill" values="#0a1622;${col};#0a1622" dur="2.4s" begin="${f1(li * 0.45 + k * 0.08)}s" repeatCount="indefinite"/></circle>`;
  }));

  // neve marinha de bits
  let bits = '';
  for (let c = 0; c < 5; c++) {
    const x = 1108 + c * 17, dur = f1(7 + r() * 6), d = -f1(r() * 8);
    const col = Array.from({ length: 16 }, () => (r() > 0.5 ? '1' : '0'));
    bits += `<g opacity=".55"><animateTransform attributeName="transform" type="translate" values="0 -200;0 200" dur="${dur}s" begin="${d}s" repeatCount="indefinite"/>
      ${col.map((b, k) => `<text x="${x}" y="${SEA + 40 + k * 18}" class="mono" font-size="12" fill="${k % 5 === 0 ? C.g : C.cyan}" opacity="${f1(0.25 + (k / 16) * 0.7)}">${b}</text>`).join('')}</g>`;
  }

  // cabo submarino com pacotes e firewall
  const CY = 958, FX = 830;
  const packet = (col, begin, to = W + 20, dur = 9) => `<rect x="-20" y="${CY - 5}" width="16" height="10" rx="3" fill="${col}" filter="url(#gw)" opacity=".95">
    <animate attributeName="x" values="-20;${to}" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/></rect>`;
  const cabo = `
  <path d="M0 ${CY} H${W}" stroke="#1a2232" stroke-width="9"/>
  <path d="M0 ${CY} H${W}" stroke="${C.lilac}" stroke-opacity=".35" stroke-width="1"/>
  ${[0, 1.5, 3, 4.5, 6, 7.5].map((b) => packet(C.g, -b)).join('')}
  <rect x="-20" y="${CY - 5}" width="16" height="10" rx="3" fill="${C.pink}" filter="url(#gw)">
    <animate attributeName="x" values="-20;${FX - 26};${FX - 26}" keyTimes="0;.7;1" dur="7s" repeatCount="indefinite"/>
    <animate attributeName="opacity" values="1;1;0;0" keyTimes="0;.7;.78;1" dur="7s" repeatCount="indefinite"/></rect>
  <g transform="translate(${FX} ${CY})">
    <path d="M0 -22 L19 -11 L19 11 L0 22 L-19 11 L-19 -11 Z" fill="#0a0f1a" stroke="${C.g}" stroke-width="1.5">
      <animate attributeName="stroke" values="${C.g};${C.g};${C.pink};${C.g}" keyTimes="0;.69;.74;1" dur="7s" repeatCount="indefinite"/></path>
    <path d="M-5 -2 V-6 A5 5 0 0 1 5 -6 V-2" fill="none" stroke="${C.ink}" stroke-width="1.6"/>
    <rect x="-7" y="-2" width="14" height="10" rx="2" fill="${C.ink}"/>
  </g>
  <text x="${FX}" y="${CY - 32}" text-anchor="middle" class="mono" font-size="10.5" fill="${C.g}">firewall</text>
  <g opacity="0"><animate attributeName="opacity" values="0;0;1;1;0" keyTimes="0;.7;.74;.95;1" dur="7s" repeatCount="indefinite"/>
    <text x="${FX - 30}" y="${CY - 32}" text-anchor="end" class="mono" font-size="10.5" fill="${C.pink}">bloqueado: 45.83.x.x</text></g>
  <text x="${W - 24}" y="${CY + 34}" text-anchor="end" class="mono" font-size="10.5" fill="${C.dim}">cabo submarino · por eles passa quase todo o tráfego entre continentes</text>`;

  const term = [
    ['$', 'sonar --scan --cabo atlantico-sul', C.ink],
    ['[+]', 'baleia-jubarte · canto entre 20 Hz e 4 kHz', C.cyan],
    ['[+]', 'rede neural: faixa de frequência confirmada', C.lilac],
    ['[!]', 'pacote malicioso no cabo · firewall bloqueou', C.pink],
  ];
  const TX = 56, TY = 836;
  const terminal = `
  <rect x="${TX}" y="${TY}" width="430" height="102" rx="8" fill="#050a12" fill-opacity=".92" stroke="${C.line}"/>
  <circle cx="${TX + 14}" cy="${TY + 13}" r="3.5" fill="${C.pink}"/><circle cx="${TX + 26}" cy="${TY + 13}" r="3.5" fill="${C.sun}"/><circle cx="${TX + 38}" cy="${TY + 13}" r="3.5" fill="${C.g}"/>
  <text x="${TX + 420}" y="${TY + 17}" text-anchor="end" class="mono" font-size="10" fill="${C.dim}">root@abissal</text>
  ${term.map(([p, t, col], i) => `<g class="in" style="animation-delay:${f1(1.2 + i * 0.7)}s"><text x="${TX + 14}" y="${TY + 40 + i * 17}" class="mono" font-size="11.5" fill="${col}"><tspan fill="${i ? col : C.g}">${esc(p)}</tspan> ${esc(t)}</text></g>`).join('')}
  <rect x="${TX + 14}" y="${TY + 40 + 3 * 17 + 6}" width="7" height="12" fill="${C.g}" class="blink"/>`;

  const rays = [[180, 40], [360, 70], [560, 55], [760, 70]].map(([x, w], i) => `
    <path d="M${x} ${SEA} L${x + w} ${SEA} L${x + w * 2.4 + 80} ${H - 60} L${x + 40} ${H - 60} Z" fill="url(#raio)">
      <animate attributeName="opacity" values=".35;.8;.35" dur="${6 + i}s" repeatCount="indefinite"/></path>`).join('');

  return `
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc("Welcome to Isabela's Universe. No espaço, um letreiro conta a história: uma desenvolvedora full stack de Itu estudou o lado sombrio para defender o lado da luz (Hackers do Bem, Cisco Ethical Hacker, OWASP), levou uma API até a produção com 170 testes e fechou 13 brechas, e agora constrói um SOC, um atlas de ameaças, um escudo para APIs e um olho para o oceano. Embaixo, no mar, uma baleia canta, o canto vira espectrograma e rede neural, e um firewall bloqueia um pacote malicioso num cabo submarino.")}">
${style}
<defs>
  <linearGradient id="ceu" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#010309"/><stop offset=".6" stop-color="#070c1e"/><stop offset="1" stop-color="#2a1a35"/>
  </linearGradient>
  <radialGradient id="poente" cx="82%" cy="100%" r="40%">
    <stop offset="0" stop-color="${C.pink}" stop-opacity=".45"/><stop offset=".5" stop-color="${C.lilac}" stop-opacity=".12"/><stop offset="1" stop-color="${C.lilac}" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="nebula" cx="15%" cy="25%" r="35%">
    <stop offset="0" stop-color="${C.lilac}" stop-opacity=".16"/><stop offset="1" stop-color="${C.lilac}" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="mar" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#0d3149"/><stop offset=".45" stop-color="#081a2b"/><stop offset="1" stop-color="#05060d"/>
  </linearGradient>
  <linearGradient id="raio" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#bfe8ff" stop-opacity=".10"/><stop offset="1" stop-color="#bfe8ff" stop-opacity="0"/>
  </linearGradient>
  <radialGradient id="halo"><stop offset="0" stop-color="${C.sun}" stop-opacity=".55"/><stop offset="1" stop-color="${C.sun}" stop-opacity="0"/></radialGradient>
  <clipPath id="acima"><rect width="${W}" height="${SEA}"/></clipPath>
  <clipPath id="letreiro"><rect x="0" y="62" width="${W}" height="420"/></clipPath>
  <clipPath id="tudo"><rect width="${W}" height="${H}" rx="18"/></clipPath>
  ${glowFilter('gw', 3)}${glowFilter('gs', 6)}
</defs>
<g clip-path="url(#tudo)">
<rect width="${W}" height="${SEA}" fill="url(#ceu)"/>
<rect width="${W}" height="${SEA}" fill="url(#nebula)"/>
<rect width="${W}" height="${SEA}" fill="url(#poente)"/>
${stars}${shooting}

<text x="${W / 2}" y="44" text-anchor="middle" font-family="${FONTE}" font-size="20" fill="#4bd5ee">Há pouco tempo, numa rede não tão distante....</text>
${crawl}

<g clip-path="url(#acima)">
  <circle cx="975" cy="${SEA - 6}" r="95" fill="url(#halo)"/>
  <circle cx="960" cy="${SEA - 14}" r="27" fill="${C.sun}" filter="url(#gs)"><animate attributeName="cy" values="${SEA - 14};${SEA - 4};${SEA - 14}" dur="20s" repeatCount="indefinite"/></circle>
  <circle cx="1024" cy="${SEA - 34}" r="15" fill="${C.pink}" filter="url(#gs)"><animate attributeName="cy" values="${SEA - 34};${SEA - 20};${SEA - 34}" dur="20s" repeatCount="indefinite"/></circle>
</g>

<g class="in" style="animation-delay:.3s">
  <text x="56" y="492" class="mono" font-size="13" fill="${C.cyan}" letter-spacing="2">WELCOME TO ISABELA'S UNIVERSE <tspan fill="${C.dim}">· MAY THE CODE BE WITH YOU</tspan></text>
</g>
<g class="in" style="animation-delay:.6s">
  <text x="52" y="552" class="sans" font-size="62" font-weight="700" fill="${C.ink}" letter-spacing="-1.5">Isabela Duarte</text>
</g>
<g class="in" style="animation-delay:.9s">
  <text x="56" y="588" class="sans" font-size="19" fill="${C.soft}">Desenvolvedora full stack · <tspan fill="${C.g}">cibersegurança</tspan> · <tspan fill="${C.cyan}">IA</tspan> · <tspan fill="${C.pink}">oceano</tspan></text>
</g>

<rect y="${SEA}" width="${W}" height="${H - SEA}" fill="url(#mar)"/>
${rays}
${[0, 1, 2, 3].map((i) => `<path d="M${925 + i * 6} ${SEA + 8 + i * 9} H${1030 - i * 8}" stroke="${C.sun}" stroke-opacity="${0.5 - i * 0.1}" stroke-width="2"><animate attributeName="stroke-opacity" values="${0.5 - i * 0.1};.08;${0.5 - i * 0.1}" dur="${2 + i * 0.6}s" repeatCount="indefinite"/></path>`).join('')}
${wave(SEA, 5, '#9fd6f0', 0.8, 5, 2)}${wave(SEA + 8, 4, '#9fd6f0', 0.25, 7, 1.5)}
${particles(r, 60, [0, SEA + 20, 1090, H - SEA - 90], [C.cyan, C.lilac, C.pink, C.ink], 50)}
<g clip-path="url(#agua)">${bits}</g>

${[[SEA, '0 m'], [SEA + 100, '50 m'], [SEA + 200, '200 m'], [SEA + 300, '1000 m']].map(([y, t]) => `<path d="M14 ${y} H26" stroke="${C.dim}"/><text x="30" y="${y + 4}" class="mono" font-size="10" fill="${C.dim}">${t}</text>`).join('')}

<g>
  <animateTransform attributeName="transform" type="translate" values="0 0;24 -10;0 0" dur="12s" repeatCount="indefinite"/>
  <g transform="translate(560 662) scale(1.1)">${whale('b')}</g>
</g>
${[0, 1, 2].map((i) => `<path d="M574 676 q22 -30 0 -60" fill="none" stroke="${C.lilac}" stroke-width="2" opacity="0" transform="translate(0 30)">
  <animate attributeName="opacity" values="0;.8;0" dur="3s" begin="${i}s" repeatCount="indefinite"/>
  <animateTransform attributeName="transform" type="translate" values="0 30;34 30" dur="3s" begin="${i}s" repeatCount="indefinite"/></path>`).join('')}
${spec}
<text x="${sx}" y="${sy + 20}" class="mono" font-size="10.5" fill="${C.lilac}">canto · 20 Hz – 4 kHz</text>
${net}
<text x="${nx0 - 4}" y="${ny + 98}" class="mono" font-size="10.5" fill="${C.cyan}">rede neural escutando</text>
${jelly(700, 900, 0.6, C.pink, 0)}${jelly(560, 880, 0.45, C.lilac, 1.2)}

<path d="M0 ${H - 26} C160 ${H - 40} 300 ${H - 18} 480 ${H - 30} C660 ${H - 42} 820 ${H - 16} 1000 ${H - 30} C1100 ${H - 38} 1160 ${H - 26} 1200 ${H - 30} V${H} H0 Z" fill="#0b0812"/>
${cabo}
${terminal}
</g>
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="18" fill="none" stroke="${C.line}"/>
</svg>`;
}

/* ------------------------------------------------------------ gerar */
save('superficie.svg', abertura());
save('sinais-vitais.svg', monitor());
save('stack.svg', stack());
save('fundo.svg', footer());

banner('faixa-sobre.svg', { cmd: "cat sobre-mim.md", depth: '−10 m', zone: 'zona da luz', title: 'Sobre mim', top: '#0f3550', bottom: '#0a2538', accent: C.cyan, kind: 'luz', seed: 1 });
banner('faixa-projetos.svg', { cmd: "ls ~/especimes", depth: '−200 m', zone: 'zona crepuscular', title: 'Espécimes catalogados', top: '#0a2236', bottom: '#071420', accent: C.g, kind: 'crepusculo', seed: 2 });
banner('faixa-missao.svg', { cmd: "echo $MISSAO", depth: '−500 m', zone: 'zona crepuscular', title: 'Minha missão', top: '#0a1b2e', bottom: '#08111d', accent: C.pink, kind: 'crepusculo', seed: 5 });
banner('faixa-conecte.svg', { cmd: "ssh isabela@linkedin", depth: '−2000 m', zone: 'zona da meia-noite', title: 'Conecte-se comigo', top: '#06090f', bottom: '#060610', accent: C.cyan, kind: 'meia-noite', seed: 6 });
banner('faixa-stack.svg', { cmd: "nmap -sV arsenal.local", depth: '−1000 m', zone: 'zona da meia-noite', title: 'Linguagens e ferramentas', top: '#070f1a', bottom: '#05080f', accent: C.lilac, kind: 'meia-noite', seed: 3 });
banner('faixa-rastro.svg', { cmd: "git shortlog -s", depth: '−4000 m', zone: 'zona abissal', title: 'Rastro de contribuições', top: '#06050c', bottom: '#0d0714', accent: C.pink, kind: 'abissal', seed: 4 });

specimen('especime-ocean-eye.svg', {
  num: '01', title: 'Ocean Eye', latin: 'Oculus oceanicus', accent: C.cyan, top: '#0d3149', depth: '200 m', seed: 11, art: artWhale(),
  rows: [['habitat', 'OBIS, NOAA e iNaturalist'], ['comportamento', ['mapeia biodiversidade real, mede o mar', 'por satélite e escuta hidrofones']]],
  stack: ['Angular 22', 'ASP.NET Core', 'PostGIS', 'Python', '4 pipelines CI'],
});
specimen('especime-sentinel-soc.svg', {
  num: '02', title: 'Sentinel SOC', latin: 'Lophius sentinella', accent: C.pink, top: '#1a1030', depth: '1000 m', seed: 12, art: artAngler(),
  rows: [['habitat', 'logs de servidores e aplicações'], ['comportamento', ['detecta no estilo Sigma, correlaciona', 'ataques e abre incidente na hora']]],
  stack: ['FastAPI', 'PostgreSQL', 'Angular', 'Wazuh', 'Docker'],
});
specimen('especime-threat-atlas.svg', {
  num: '03', title: 'Threat Atlas', latin: 'Medusa reticulata', accent: C.sun, top: '#1d1a12', depth: '1000 m', seed: 13, art: artJelly(),
  rows: [['habitat', 'oito fontes públicas de ameaças'], ['comportamento', ['liga IOCs num grafo, explica o risco,', 'mapeia ATT&CK e exporta STIX 2.1']]],
  stack: ['Python', 'Angular', 'grafos', 'ATT&CK', 'STIX 2.1'],
});
specimen('especime-api-shield.svg', {
  num: '04', title: 'API Shield', latin: 'Nautilus clypeus', accent: C.g, top: '#0b2a22', depth: '4000 m', seed: 14, art: artNautilus(),
  rows: [['habitat', 'contratos OpenAPI'], ['comportamento', ['testa câmara por câmara o OWASP API', 'Top 10, com ZAP e relatório SARIF']]],
  stack: ['C# · .NET 10', 'Python', 'OWASP ZAP', 'SARIF', 'Docker'],
});

/* ------------------------------------------------------------ rota da carreira */
function carreira() {
  const W = 1200, H = 470, LY = 235, r = rng(21);
  const marcos = [
    ['2024 – 2025', 'Marketplace', ['Recover Farma', 'e-commerce, pedidos', 'e atendimento'], C.soft],
    ['2025', 'Cloud na prática', ['Bootcamp Code Girls AWS', 'Lambda, S3, Step Functions', 'e CloudFormation'], C.sun],
    ['mar – set 2026', 'Full Stack Júnior', ['contrato PJ', 'APIs REST, banco de dados', 'e interface'], C.g],
    ['jun 2026', 'Hackathon Neural Rose', ['WeHandle × PUC Campinas', 'risco de fornecedores', 'a partir do CNPJ'], C.lilac],
    ['2026', 'API até produção', ['170 testes, pentest 13 → 0', 'JWT, CSP, Docker e CI', 'em C#/.NET e Angular'], C.pink],
    ['2026', 'Formada em ADS', ['Faculdade CEUNSP', 'Hackers do Bem: Especialista', 'Cisco Ethical Hacker'], C.cyan],
    ['dez 2026', 'Projetos autorais', ['Ocean Eye, Sentinel SOC,', 'Threat Atlas e API Shield', 'tudo em PRs com CI'], C.g],
  ];
  const x0 = 96, x1 = W - 96, step = (x1 - x0) / (marcos.length - 1);
  const cw = 196;
  let out = '';
  marcos.forEach(([quando, titulo, linhas, col], i) => {
    const x = f1(x0 + i * step), up = i % 2 === 0;
    const cy = up ? 40 : LY + 46, d = f1(0.4 + i * 0.35);
    const bx = Math.min(Math.max(x - cw / 2, 16), W - 16 - cw);
    out += `
<g class="in" style="animation-delay:${d}s">
  <path d="M${x} ${up ? cy + 150 : LY + 8} V${up ? LY - 8 : cy}" stroke="${col}" stroke-opacity=".5" stroke-dasharray="2 4"/>
  <rect x="${f1(bx)}" y="${cy}" width="${cw}" height="150" rx="10" fill="#08101b" stroke="${col}" stroke-opacity=".45"/>
  <text x="${f1(bx + 14)}" y="${cy + 26}" class="mono" font-size="11" letter-spacing="1" fill="${col}">${esc(quando.toUpperCase())}</text>
  <text x="${f1(bx + 14)}" y="${cy + 52}" class="sans" font-size="15" font-weight="700" fill="${C.ink}">${esc(titulo)}</text>
  ${linhas.map((l, j) => `<text x="${f1(bx + 14)}" y="${cy + 80 + j * 19}" class="sans" font-size="12" fill="${C.soft}">${esc(l)}</text>`).join('')}
</g>
<circle cx="${x}" cy="${LY}" r="7" fill="#05080f" stroke="${col}" stroke-width="2"/>
<circle cx="${x}" cy="${LY}" r="3" fill="${col}" opacity=".3">
  <animate attributeName="opacity" values=".3;1;.3" dur="7s" begin="${f1(i * 1)}s" repeatCount="indefinite"/>
</circle>`;
  });
  return `
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc('Rota da carreira: ' + marcos.map(([q, t, l]) => `${q}, ${t}: ${l.join(', ')}`).join('; '))}">
${style}
<defs>
  <linearGradient id="bg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0a2236"/><stop offset="1" stop-color="#090611"/></linearGradient>
  <linearGradient id="rota" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${C.cyan}"/><stop offset=".5" stop-color="${C.lilac}"/><stop offset="1" stop-color="${C.pink}"/></linearGradient>
  <clipPath id="c"><rect width="${W}" height="${H}" rx="14"/></clipPath>
  ${glowFilter('gr', 4)}
</defs>
<g clip-path="url(#c)">
  <rect width="${W}" height="${H}" fill="url(#bg)"/>
  ${particles(r, 40, [0, 0, W, H], [C.cyan, C.lilac, C.pink], 20)}
  <path d="M40 ${LY} H${W - 40}" stroke="url(#rota)" stroke-width="2" stroke-opacity=".7"/>
  <circle cx="40" cy="${LY}" r="5" fill="${C.ink}" filter="url(#gr)">
    <animate attributeName="cx" values="40;${W - 40}" dur="7s" repeatCount="indefinite"/>
  </circle>
  ${out}
  <text x="${W - 40}" y="${H - 16}" text-anchor="end" class="mono" font-size="11" fill="${C.dim}">próxima parada: o seu time →</text>
</g>
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="14" fill="none" stroke="${C.line}"/>
</svg>`;
}
save('carreira.svg', carreira());
banner('faixa-carreira.svg', { cmd: "git log --oneline carreira", depth: '−50 m', zone: 'zona da luz', title: 'Rota da carreira', top: '#0d3047', bottom: '#0a2236', accent: C.sun, kind: 'luz', seed: 7 });
console.log('ok');
