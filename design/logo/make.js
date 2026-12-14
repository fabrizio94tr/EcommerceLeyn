// Genera le proposte di logo ALANA: pagine HTML -> PNG e un PDF unico.
const { chromium } = require('playwright');
const fs = require('fs'); const path = require('path');
const OUT = path.join(__dirname, 'out');
const INK = '#0F0E10', GOLD = '#D6B98E', CREAM = '#F2EEE9';
const FONTS = '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bodoni+Moda:ital,opsz,wght@0,6..96,400..700;1,6..96,400..700&family=Italiana&family=Pinyon+Script&family=Manrope:wght@400;600;700&display=block">';

// Logotipo "Couture": lettere disegnate (A senza stanghetta), contrasto spesso/sottile tipo Didone
function couture(color, h = 100) {
  const T = 14, t = 3.2, H = 100; // spesso, sottile, altezza
  const glyph = { // larghezze e tracciati per altezza 100
    A: { w: 74, d: (x) => `M${x} ${H} L${x + 37 - t / 2} 0 L${x + 37 + t / 2} 0 L${x + t * 1.2} ${H}Z M${x + 37 - 2} 0 L${x + 37 + T - 4} 0 L${x + 74} ${H} L${x + 74 - T * 1.15} ${H}Z` },
    L: { w: 50, d: (x) => `M${x} 0 h${T} v${H - t} h${50 - T} v${t} h-50Z` },
    N: { w: 70, d: (x) => `M${x} 0 h${t} v${H} h-${t}Z M${x} 0 h${T * 1.05} L${x + 70} ${H} h-${T * 1.05}Z M${x + 70 - t} 0 h${t} v${H} h-${t}Z` }
  };
  const word = 'ALANA', gap = 26; let x = 0, d = '';
  for (const ch of word) { d += glyph[ch].d(x) + ' '; x += glyph[ch].w + gap; }
  const w = x - gap;
  return `<svg viewBox="0 0 ${w} ${H}" style="height:${h}px;display:block" aria-label="ALANA"><path d="${d}" fill="${color}"/></svg>`;
}
function coutureMark(color, bg, s) {
  const T = 14, t = 3.2;
  return `<svg viewBox="0 0 120 120" style="width:${s}px;height:${s}px;display:block"><rect width="120" height="120" fill="${bg}"/><g transform="translate(23 18) scale(1 .84)"><path d="M0 100 L${37 - t / 2} 0 L${37 + t / 2} 0 L${t * 1.2} 100Z M35 0 L${37 + T - 4} 0 L74 100 L${74 - T * 1.15} 100Z" fill="${color}"/></g><circle cx="60" cy="104" r="3.2" fill="${GOLD}"/></svg>`;
}

const P = [
  { id: 'classica', name: 'Classica', tag: 'Evoluzione del logo attuale',
    text: 'Il logotipo che c’è già sul sito, senza la parola “Beauty”. Bodoni con lettere molto spaziate: elegante, sobrio, si legge bene anche molto piccolo.',
    fonts: 'Bodoni Moda', 
    word: (c, h) => `<span style="font-family:'Bodoni Moda';font-weight:500;font-size:${h}px;letter-spacing:.34em;margin-right:-.34em;color:${c};line-height:1;display:block">ALANA</span>`,
    mark: (c, bg, s) => `<div style="width:${s}px;height:${s}px;background:${bg};display:grid;place-items:center"><div style="width:72%;height:72%;border:${Math.max(1, s / 90)}px solid ${c};display:grid;place-items:center;font-family:'Bodoni Moda';font-weight:500;font-size:${s * .46}px;color:${c};line-height:1;padding-top:${s * .04}px">A</div></div>` },
  { id: 'couture', name: 'Couture', tag: 'La più distintiva',
    text: 'Lettere disegnate apposta: le A senza stanghetta diventano “Λ”, con il contrasto tra tratti spessi e sottili delle maison di moda. Riconoscibile anche solo dalla forma, ottimo su etichette e packaging.',
    fonts: 'Lettering disegnato su misura',
    word: (c, h) => couture(c, h), mark: (c, bg, s) => coutureMark(c, bg, s) },
  { id: 'corsivo', name: 'Corsivo', tag: 'Femminile e morbido',
    text: '“alana” minuscolo in Bodoni corsivo, con un punto oro che fa da firma. Più caldo e femminile, adatto a cosmetici e beauty; resta elegante accanto al nero del sito.',
    fonts: 'Bodoni Moda corsivo',
    word: (c, h) => `<span style="font-family:'Bodoni Moda';font-style:italic;font-weight:500;font-size:${h * 1.45}px;letter-spacing:-.01em;color:${c};line-height:.8;display:inline-flex;align-items:baseline;gap:.04em">alana<i style="display:inline-block;width:.13em;height:.13em;border-radius:50%;background:${GOLD}"></i></span>`,
    mark: (c, bg, s) => `<div style="width:${s}px;height:${s}px;background:${bg};display:grid;place-items:center;border-radius:50%"><span style="font-family:'Bodoni Moda';font-style:italic;font-weight:500;font-size:${s * .62}px;color:${c};line-height:1;margin-top:-${s * .12}px">a<i style="display:inline-block;width:.12em;height:.12em;border-radius:50%;background:${GOLD};margin-left:.02em"></i></span></div>` },
  { id: 'firma', name: 'Firma', tag: 'Personale, come una firma',
    text: '“Alana” scritto in calligrafia, come la firma di chi seleziona i prodotti. Racconta un negozio con una persona dietro; va accompagnato dal sito in Bodoni per restare leggibile.',
    fonts: 'Pinyon Script',
    word: (c, h) => `<span style="font-family:'Pinyon Script';font-size:${h * 1.6}px;color:${c};line-height:1.15;display:block;padding:0 .08em">Alana</span>`,
    mark: (c, bg, s) => `<div style="width:${s}px;height:${s}px;background:${bg};display:grid;place-items:center"><span style="font-family:'Pinyon Script';font-size:${s * .78}px;color:${c};line-height:1;margin-top:${s * .06}px">A</span></div>` },
  { id: 'arco', name: 'Arco', tag: 'Il richiamo allo specchio',
    text: 'ALANA in un carattere sottilissimo, con un arco oro sopra la A centrale: ricorda uno specchio da toeletta o una porta di boutique. Leggero e luminoso.',
    fonts: 'Italiana',
    word: (c, h) => `<span style="position:relative;display:inline-block;white-space:nowrap;font-family:'Italiana';font-size:${h * 1.05}px;letter-spacing:.3em;margin-right:-.3em;color:${c};line-height:1;padding-top:${h * .28}px">ALANA<svg viewBox="0 0 100 50" style="position:absolute;left:50%;top:0;transform:translateX(calc(-50% - .15em));width:${h * .95}px;height:${h * .48}px;overflow:visible"><path d="M4 50 A46 46 0 0 1 96 50" fill="none" stroke="${GOLD}" stroke-width="2.4"/></svg></span>`,
    mark: (c, bg, s) => `<div style="width:${s}px;height:${s}px;background:${bg};display:grid;place-items:center"><div style="position:relative;width:58%;height:76%;border:${Math.max(1, s / 70)}px solid ${GOLD};border-bottom:0;border-radius:${s}px ${s}px 0 0;display:grid;place-items:end center"><span style="font-family:'Italiana';font-size:${s * .44}px;color:${c};line-height:.9">A</span></div></div>` }
];

const css = `*{box-sizing:border-box}body{margin:0;font-family:Manrope,sans-serif;color:${INK};-webkit-print-color-adjust:exact;print-color-adjust:exact}
.pg{width:1600px;height:1000px;position:relative;overflow:hidden;page-break-after:always}
.k{font-size:15px;font-weight:700;letter-spacing:.18em;text-transform:uppercase;color:#6E6A66}
h1,h2{font-family:'Bodoni Moda';font-weight:500;margin:0;letter-spacing:.02em}
.grid{display:grid;grid-template-columns:1.25fr 1fr;height:100%}
.hero{background:${CREAM};display:flex;flex-direction:column;justify-content:space-between;padding:56px 64px}
.hero .big{flex:1;display:grid;place-items:center}
.hero p{font-size:19px;line-height:1.55;max-width:56ch;margin:10px 0 0;color:#3E3A37}
.side{display:grid;grid-template-rows:230px 300px 470px;gap:0}
.cell{display:grid;place-items:center;position:relative}
.cell .lab{position:absolute;left:24px;top:18px;font-size:12px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;opacity:.6}
.marks{display:flex;gap:28px;align-items:flex-end}
.marks small{display:block;text-align:center;font-size:12px;color:#6E6A66;margin-top:8px}
.mock{display:grid;grid-template-columns:1fr 1fr;gap:0;background:#E9E5DF}
.hdr{background:#fff;margin:22px;box-shadow:0 10px 30px -14px rgba(0,0,0,.25);overflow:hidden}
.hdr .tb{background:${INK};color:${GOLD};font-size:9px;text-align:center;padding:5px;letter-spacing:.04em}
.hdr .bar{display:grid;grid-template-columns:1fr auto 1fr;gap:14px;align-items:center;padding:14px 16px;border-bottom:1px solid #eee}.hdr .bar .ico{justify-content:flex-end}
.hdr .nav{display:flex;gap:8px;font-size:7px;font-weight:700;letter-spacing:.1em}
.ico{display:flex;gap:9px}.ico i{width:12px;height:12px;border:1.5px solid ${INK};border-radius:50%}
.hdr .hero2{height:90px;background:${INK};display:flex;align-items:center;padding:0 18px;color:#fff;font-family:'Bodoni Moda';font-size:20px;letter-spacing:.03em}
.phone{width:170px;margin:22px auto;background:#1D232B;border-radius:24px;padding:8px}
.phone .scr{background:#fff;border-radius:17px;overflow:hidden;height:390px}
.bag{position:relative;width:130px;height:150px;background:${INK};margin-top:24px;display:grid;place-items:center}
.bag::before{content:"";position:absolute;top:-34px;left:40px;width:70px;height:46px;border:4px solid #2B2A2C;border-bottom:0;border-radius:40px 40px 0 0}
.tag{width:110px;height:110px;border-radius:50%;background:${GOLD};display:grid;place-items:center}
`;

function page(p, i) {
  const m = (c, bg, s) => p.mark(c, bg, s);
  return `<section class="pg"><div class="grid">
    <div class="hero">
      <div><span class="k">Proposta ${i + 1} di ${P.length} · ${p.tag}</span><h1 style="font-size:58px;margin-top:10px">${p.name}</h1><p>${p.text}</p></div>
      <div class="big">${p.word(INK, 120)}</div>
      <div class="k" style="font-size:13px">Carattere: ${p.fonts} · Colori: nero #0F0E10 · oro champagne #D6B98E</div>
    </div>
    <div class="side">
      <div class="cell" style="background:${INK}"><span class="lab" style="color:#fff">Su fondo scuro</span>${p.word('#fff', 64)}</div>
      <div class="cell" style="background:#fff"><span class="lab">Simbolo · icona del sito e profilo social</span>
        <div class="marks"><div>${m('#fff', INK, 150)}<small>Profilo social</small></div><div>${m(INK, CREAM, 88)}<small>App</small></div><div>${m(GOLD, INK, 40)}<small>Favicon</small></div><div>${m('#fff', INK, 18)}<small>16 px</small></div></div></div>
      <div class="mock">
        <div><div class="hdr"><div class="tb">Spedizione gratuita sopra € 49,00</div><div class="bar"><span class="nav"><span>ABBIGLIAMENTO</span><span>COSMETICI</span></span>${p.word(INK, 22)}<span class="ico"><i></i><i></i><i></i></span></div><div class="hero2">Nuova stagione.</div></div>
          <div style="display:flex;justify-content:center;gap:26px;align-items:center"><div class="bag">${p.word(GOLD, 22)}</div><div class="tag">${m(INK, 'transparent', 84)}</div></div></div>
        <div class="phone"><div class="scr"><div style="background:${INK};height:14px"></div><div style="display:flex;align-items:center;justify-content:space-between;padding:12px 12px;border-bottom:1px solid #eee"><span style="width:14px;height:10px;border-top:2px solid ${INK};border-bottom:2px solid ${INK}"></span>${p.word(INK, 18)}<span style="width:12px;height:12px;border:1.5px solid ${INK}"></span></div><div style="height:150px;background:linear-gradient(135deg,#6B4BB5,#3B2766)"></div><div style="padding:10px;font-family:'Bodoni Moda';font-size:16px">NUOVA STAGIONE.</div></div></div>
      </div>
    </div>
  </div></section>`;
}
function cover() {
  return `<section class="pg" style="background:${INK};color:#fff;padding:70px 80px;display:flex;flex-direction:column;gap:30px">
    <div><span class="k" style="color:${GOLD}">Proposte logo · dicembre 2026</span><h1 style="font-size:80px;margin-top:12px">ALANA</h1>
    <p style="font-size:20px;color:#CFC8BF;max-width:70ch;line-height:1.55;margin:12px 0 0">Cinque direzioni per il logo del negozio, tutte pensate per lo stile Noir Editorial del sito: nero, oro champagne e caratteri con le grazie. Nelle pagine successive ogni proposta è mostrata su fondo chiaro e scuro, come icona e nel sito.</p></div>
    <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:16px;flex:1">${P.map((p, i) => `<div style="background:${CREAM};color:${INK};display:flex;flex-direction:column;justify-content:space-between;padding:22px"><span class="k" style="font-size:12px">${i + 1} · ${p.name}</span><div style="display:grid;place-items:center;flex:1">${p.word(INK, 40)}</div><div style="display:flex;justify-content:center">${p.mark('#fff', INK, 70)}</div></div>`).join('')}</div>
  </section>`;
}
function compare() {
  return `<section class="pg" style="background:#E9E5DF;padding:60px 70px;display:flex;flex-direction:column;gap:22px"><div><span class="k">Confronto</span><h2 style="font-size:46px;margin-top:8px">Le 5 proposte nell’intestazione del sito</h2></div>
  ${P.map((p, i) => `<div style="background:#fff;display:flex;align-items:center;justify-content:space-between;padding:20px 34px;height:118px;box-shadow:0 8px 24px -14px rgba(0,0,0,.2)"><span class="k" style="width:200px">${i + 1} · ${p.name}</span><span style="display:flex;gap:18px;font-size:12px;font-weight:700;letter-spacing:.1em"><span>ABBIGLIAMENTO</span><span>COSMETICI</span></span>${p.word(INK, 34)}<span style="width:200px;display:flex;justify-content:flex-end">${p.mark('#fff', INK, 56)}</span></div>`).join('')}</section>`;
}

(async () => {
  const html = `<!doctype html><html lang="it"><head><meta charset="utf-8">${FONTS}<style>${css}@page{size:1600px 1000px;margin:0}</style></head><body>${cover()}${P.map(page).join('')}${compare()}</body></html>`;
  fs.writeFileSync(path.join(OUT, 'proposte-logo.html'), html);
  const b = await chromium.launch();
  const pg = await b.newPage({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 1.5 });
  await pg.goto('file://' + path.join(OUT, 'proposte-logo.html'), { waitUntil: 'networkidle' });
  await pg.evaluate(() => document.fonts.ready);
  const n = await pg.locator('.pg').count();
  for (let i = 0; i < n; i++) await pg.locator('.pg').nth(i).screenshot({ path: path.join(OUT, `p${i}.png`) });
  await pg.pdf({ path: path.join(OUT, 'ALANA-Proposte-logo.pdf'), width: '1600px', height: '1000px', printBackground: true });
  await b.close();
  console.log('ok', n);
})();
