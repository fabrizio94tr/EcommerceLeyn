// Genera i file finali del logo ALANA "Couture": SVG (RGB), PDF ed EPS (CMYK, vettoriali), PNG trasparenti.
// Uso: node build.js  (richiede Playwright solo per i PNG)
const fs = require('fs'), path = require('path');
const OUT = path.join(__dirname, 'files');
const T = 14, t = 3.2, H = 100, GAP = 26;
const COL = {
  nero: { rgb: '#0F0E10', cmyk: [60, 50, 40, 100] },
  oro: { rgb: '#D6B98E', cmyk: [15, 25, 50, 0] },
  bianco: { rgb: '#FFFFFF', cmyk: [0, 0, 0, 0] }
};
// Glifi: liste di poligoni (riempiti separatamente) per altezza 100
const G = {
  A: { w: 74, p: x => [[[x, H], [x + 37 - t / 2, 0], [x + 37 + t / 2, 0], [x + t * 1.2, H]], [[x + 35, 0], [x + 37 + T - 4, 0], [x + 74, H], [x + 74 - T * 1.15, H]]] },
  L: { w: 50, p: x => [[[x, 0], [x + T, 0], [x + T, H - t], [x + 50, H - t], [x + 50, H], [x, H]]] },
  N: { w: 70, p: x => [[[x, 0], [x + t, 0], [x + t, H], [x, H]], [[x, 0], [x + T * 1.05, 0], [x + 70, H], [x + 70 - T * 1.05, H]], [[x + 70 - t, 0], [x + 70, 0], [x + 70, H], [x + 70 - t, H]]] }
};
function word(dx = 0, dy = 0, s = 1) {
  let x = 0, polys = [];
  for (const ch of 'ALANA') { polys.push(...G[ch].p(x)); x += G[ch].w + GAP; }
  return { polys: polys.map(p => p.map(([a, b]) => [dx + a * s, dy + b * s])), w: (x - GAP) * s, h: H * s };
}
function symbol(dx = 0, dy = 0, s = 1) {
  return { polys: G.A.p(0).map(p => p.map(([a, b]) => [dx + a * s, dy + b * s])), dot: [dx + 37 * s, dy + 94 * s, 4.6 * s], w: 74 * s, h: H * s };
}
// Composizioni: {w,h, parts:[{polys, color}], dots:[{c:[x,y,r], color}]}
function comp(kind, col, dotCol) {
  const pad = 0; // area di rispetto gestita dal margine del file
  if (kind === 'logo') { const w = word(); return { w: w.w, h: w.h, polys: [[w.polys, col]], dots: [] }; }
  if (kind === 'simbolo') { const s = symbol(); return { w: s.w, h: s.h, polys: [[s.polys, col]], dots: [[s.dot, dotCol]] }; }
  if (kind === 'verticale') {
    const ww = word(0, 0, 1); const ss = 1.35; const s = symbol((ww.w - 74 * ss) / 2, 0, ss);
    const w2 = word(0, s.h + 46, 1);
    return { w: ww.w, h: s.h + 46 + w2.h, polys: [[s.polys, col], [w2.polys, col]], dots: [[s.dot, dotCol]] };
  }
}
const M = 0.12; // margine = 12% del lato maggiore
function svg(c) {
  const m = Math.max(c.w, c.h) * M, W = c.w + 2 * m, Hh = c.h + 2 * m;
  const f = n => +n.toFixed(2);
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${f(W)} ${f(Hh)}" width="${f(W)}" height="${f(Hh)}"><title>ALANA</title><g transform="translate(${f(m)} ${f(m)})">`;
  for (const [polys, col] of c.polys) for (const p of polys) s += `<path fill="${COL[col].rgb}" d="M${p.map(([x, y]) => f(x) + ' ' + f(y)).join(' L')}Z"/>`;
  for (const [[x, y, r], col] of c.dots) s += `<circle fill="${COL[col].rgb}" cx="${f(x)}" cy="${f(y)}" r="${f(r)}"/>`;
  return s + '</g></svg>';
}
// Disegno in coordinate PostScript (origine in basso a sinistra) con larghezza fisica in mm
function psOps(c, widthMm, eps) {
  const m = Math.max(c.w, c.h) * M, k = (widthMm / 25.4 * 72) / (c.w + 2 * m);
  const W = (c.w + 2 * m) * k, Hh = (c.h + 2 * m) * k;
  const X = x => ((x + m) * k).toFixed(3), Y = y => (Hh - (y + m) * k).toFixed(3);
  const cm = col => COL[col].cmyk.map(v => (v / 100).toFixed(2)).join(' ');
  let o = '';
  for (const [polys, col] of c.polys) for (const p of polys) {
    o += eps ? `${cm(col)} setcmykcolor newpath ` : `${cm(col)} k `;
    p.forEach(([x, y], i) => { o += `${X(x)} ${Y(y)} ${i ? (eps ? 'lineto' : 'l') : (eps ? 'moveto' : 'm')} `; });
    o += eps ? 'closepath fill\n' : 'h f\n';
  }
  for (const [[x, y, r], col] of c.dots) {
    const cx = +X(x), cy = +Y(y), R = r * k, q = R * 0.5523;
    if (eps) o += `${cm(col)} setcmykcolor newpath ${cx} ${cy} ${R.toFixed(3)} 0 360 arc closepath fill\n`;
    else o += `${cm(col)} k ${cx + R} ${cy} m ${cx + R} ${cy + q} ${cx + q} ${cy + R} ${cx} ${cy + R} c ${cx - q} ${cy + R} ${cx - R} ${cy + q} ${cx - R} ${cy} c ${cx - R} ${cy - q} ${cx - q} ${cy - R} ${cx} ${cy - R} c ${cx + q} ${cy - R} ${cx + R} ${cy - q} ${cx + R} ${cy} c h f\n`.replace(/(\d+\.\d{4,})/g, n => (+n).toFixed(3));
  }
  return { o, W, Hh };
}
function pdf(c, widthMm) {
  const { o, W, Hh } = psOps(c, widthMm, false);
  const objs = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W.toFixed(2)} ${Hh.toFixed(2)}] /Contents 4 0 R >>`,
    `<< /Length ${Buffer.byteLength(o)} >>\nstream\n${o}endstream`,
    '<< /Title (ALANA logo) /Producer (ALANA brand files) >>'
  ];
  let s = '%PDF-1.4\n%\xE2\xE3\xCF\xD3\n', offs = [];
  objs.forEach((b, i) => { offs.push(Buffer.byteLength(s, 'latin1')); s += `${i + 1} 0 obj\n${b}\nendobj\n`; });
  const x = Buffer.byteLength(s, 'latin1');
  s += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` + offs.map(n => String(n).padStart(10, '0') + ' 00000 n \n').join('');
  s += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R /Info 5 0 R >>\nstartxref\n${x}\n%%EOF\n`;
  return Buffer.from(s, 'latin1');
}
function eps(c, widthMm) {
  const { o, W, Hh } = psOps(c, widthMm, true);
  return `%!PS-Adobe-3.0 EPSF-3.0\n%%Title: ALANA logo\n%%BoundingBox: 0 0 ${Math.ceil(W)} ${Math.ceil(Hh)}\n%%HiResBoundingBox: 0 0 ${W.toFixed(3)} ${Hh.toFixed(3)}\n%%LanguageLevel: 2\n%%EndComments\ngsave\n${o}grestore\nshowpage\n%%EOF\n`;
}
const VARIANTS = [
  ['logo', 'nero', 'nero', 120], ['logo', 'bianco', 'bianco', 120], ['logo', 'oro', 'oro', 120],
  ['simbolo', 'nero', 'oro', 40], ['simbolo', 'nero', 'nero', 40], ['simbolo', 'bianco', 'oro', 40], ['simbolo', 'oro', 'oro', 40],
  ['verticale', 'nero', 'oro', 90], ['verticale', 'bianco', 'oro', 90], ['verticale', 'oro', 'oro', 90]
];
const name = (k, col, dot) => `ALANA-${k}-${col}${k !== 'logo' && dot !== col ? '-punto-' + dot : ''}`;
(async () => {
  for (const d of ['svg', 'pdf-cmyk', 'eps-cmyk', 'png']) fs.mkdirSync(path.join(OUT, d), { recursive: true });
  const svgs = [];
  for (const [k, col, dot, mm] of VARIANTS) {
    const c = comp(k, col, dot), n = name(k, col, dot), s = svg(c);
    fs.writeFileSync(path.join(OUT, 'svg', n + '.svg'), s);
    fs.writeFileSync(path.join(OUT, 'pdf-cmyk', n + '.pdf'), pdf(c, mm));
    fs.writeFileSync(path.join(OUT, 'eps-cmyk', n + '.eps'), eps(c, mm));
    svgs.push([n, s, k]);
  }
  const { chromium } = require('playwright');
  const b = await chromium.launch(); const pg = await b.newPage();
  for (const [n, s, k] of svgs) {
    const w = k === 'simbolo' ? 1600 : 4000;
    await pg.setViewportSize({ width: w, height: 3000 });
    await pg.setContent(`<html><body style="margin:0;background:transparent">${s.replace(/width="[^"]+" height="[^"]+"/, `width="${w}"`)}</body></html>`);
    await pg.locator('svg').screenshot({ path: path.join(OUT, 'png', n + '.png'), omitBackground: true });
  }
  // Icone social / favicon su fondo pieno
  for (const [bg, fg] of [['#0F0E10', '#FFFFFF'], ['#F2EEE9', '#0F0E10']]) {
    const s = symbol(1000 / 2 - 74 * 5.6 / 2, 500 - 50 * 5.6 - 10, 5.6);
    const body = s.polys.map(p => `<path fill="${fg}" d="M${p.map(a => a.join(' ')).join(' L')}Z"/>`).join('') + `<circle fill="#D6B98E" cx="${s.dot[0]}" cy="${s.dot[1]}" r="${s.dot[2]}"/>`;
    await pg.setViewportSize({ width: 1000, height: 1000 });
    await pg.setContent(`<html><body style="margin:0"><svg viewBox="0 0 1000 1000" width="1000" height="1000"><rect width="1000" height="1000" fill="${bg}"/>${body}</svg></body></html>`);
    await pg.locator('svg').screenshot({ path: path.join(OUT, 'png', `ALANA-icona-social-${bg === '#0F0E10' ? 'nera' : 'chiara'}.png`) });
  }
  await b.close();
  console.log('ok');
})();
