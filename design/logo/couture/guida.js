// Scheda d'uso del logo per tipografia e packaging -> files/ALANA-guida-logo.pdf
const fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
const S = n => fs.readFileSync(path.join(__dirname, 'files/svg', n + '.svg'), 'utf8').replace(/width="[^"]+" height="[^"]+"/, 'style="width:100%;height:100%"');
const css = `*{box-sizing:border-box}body{margin:0;font-family:Manrope,Arial,sans-serif;color:#0F0E10;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.pg{width:297mm;height:210mm;padding:14mm 16mm;page-break-after:always;position:relative;overflow:hidden}
h1{font-family:'Bodoni Moda',serif;font-weight:500;font-size:30pt;margin:0 0 2mm}h2{font-size:8pt;letter-spacing:.18em;text-transform:uppercase;margin:0 0 3mm;color:#6E6A66}
p,li{font-size:9pt;line-height:1.5;margin:0}ul{margin:0;padding-left:4mm}
.g{display:grid;gap:6mm}.box{border-radius:2mm;display:grid;place-items:center;padding:6mm}
.sw{display:flex;gap:4mm;align-items:stretch}.sw>div{flex:1;border-radius:2mm;padding:4mm;font-size:8.5pt;line-height:1.55;min-height:38mm;display:flex;flex-direction:column;justify-content:flex-end}
.k{font-size:7.5pt;color:#6E6A66;margin-top:2mm}`;
const fonts = '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bodoni+Moda:opsz,wght@6..96,500&family=Manrope:wght@400;700&display=block">';
const html = `<!doctype html><html><head><meta charset="utf-8">${fonts}<style>${css}@page{size:297mm 210mm;margin:0}</style></head><body>
<section class="pg" style="display:grid;grid-template-columns:1.1fr 1fr;gap:10mm">
 <div style="display:flex;flex-direction:column;gap:7mm">
  <div><h2>Logo ALANA · versione Couture</h2><h1>Guida d’uso</h1><p>Il logo è disegnato a tracciati: nessun font da installare. Usare sempre i file forniti, senza ridisegnare, deformare o cambiare la spaziatura delle lettere.</p></div>
  <div class="g" style="grid-template-columns:1fr 1fr">
   <div class="box" style="background:#F2EEE9;height:34mm"><div style="width:85%;height:12mm">${S('ALANA-logo-nero')}</div></div>
   <div class="box" style="background:#0F0E10;height:34mm"><div style="width:85%;height:12mm">${S('ALANA-logo-bianco')}</div></div>
   <div class="box" style="background:#0F0E10;height:44mm"><div style="width:70%;height:34mm">${S('ALANA-verticale-oro')}</div></div>
   <div class="box" style="background:#F2EEE9;height:44mm;grid-template-columns:1fr 1fr 1fr;gap:4mm"><div style="height:24mm">${S('ALANA-simbolo-nero-punto-oro')}</div><div style="height:24mm;background:#0F0E10">${S('ALANA-simbolo-bianco-punto-oro')}</div><div style="height:24mm">${S('ALANA-simbolo-oro')}</div></div>
  </div>
  <div><h2>Quale versione usare</h2><ul>
   <li><b>Logo orizzontale</b>: coperchi, fasce, etichette larghe, sito, email.</li>
   <li><b>Logo verticale</b>: scatole quadrate, buste, biglietti, adesivi tondi.</li>
   <li><b>Simbolo Λ</b>: tappi, fondi delle scatole, sigilli, adesivi piccoli, profilo social.</li></ul></div>
 </div>
 <div style="display:flex;flex-direction:column;gap:7mm">
  <div><h2>Colori</h2><div class="sw">
   <div style="background:#0F0E10;color:#fff"><b>Nero</b>HEX #0F0E10<br>RGB 15 14 16<br>CMYK 60 50 40 100 (nero ricco, fondi pieni)<br>Testi piccoli: solo K 100<br>Pantone rif. Black 6 C</div>
   <div style="background:#D6B98E"><b>Oro champagne</b>HEX #D6B98E<br>RGB 214 185 142<br>CMYK 15 25 50 0<br>Pantone rif. 7502 C<br>Stampa a caldo: lamina oro chiaro / champagne</div>
   <div style="background:#F2EEE9"><b>Avorio</b> (fondi)<br>HEX #F2EEE9<br>CMYK 4 5 7 0</div></div>
   <p class="k">I riferimenti Pantone e CMYK sono indicativi: chiedere sempre una prova colore alla tipografia prima della tiratura.</p></div>
  <div><h2>Area di rispetto e misure minime</h2>
   <div style="display:flex;gap:6mm;align-items:center"><div style="position:relative;width:62mm;height:26mm;border:0.3mm dashed #B9B2A9;display:grid;place-items:center"><div style="width:44mm;height:10mm">${S('ALANA-logo-nero')}</div></div>
   <p>Lasciare attorno al logo uno spazio libero pari almeno all’altezza della <b>L</b>. I file hanno già questo margine.</p></div>
   <ul style="margin-top:3mm"><li>Logo orizzontale: larghezza minima <b>25 mm</b> in stampa, 100 px a schermo.</li><li>Logo verticale: larghezza minima <b>20 mm</b>.</li><li>Simbolo: altezza minima <b>6 mm</b>; sotto i 10 mm il punto oro può essere tolto (usare <i>simbolo-nero</i> o <i>simbolo-oro</i>).</li><li>In <b>stampa a caldo o rilievo</b> le aste sottili sono di circa 0,7 mm con il logo largo 120 mm: sotto i 40 mm di larghezza preferire la stampa a colori o chiedere al fornitore.</li></ul></div>
  <div><h2>Formati nella cartella</h2><ul><li><b>pdf-cmyk</b> ed <b>eps-cmyk</b>: per tipografia e scatolificio (vettoriali, CMYK, scalabili senza perdita).</li><li><b>svg</b>: per sito, Canva, Illustrator, Figma.</li><li><b>png</b>: trasparenti ad alta risoluzione per social, documenti e anteprime.</li></ul></div>
 </div>
</section></body></html>`;
(async () => { const b = await chromium.launch(); const pg = await b.newPage(); await pg.setContent(html, { waitUntil: 'networkidle' }); await pg.evaluate(() => document.fonts.ready);
  await pg.pdf({ path: path.join(__dirname, 'files/ALANA-guida-logo.pdf'), width: '297mm', height: '210mm', printBackground: true });
  await pg.setViewportSize({ width: 1123, height: 794 }); await pg.screenshot({ path: '/tmp/claude-0/s/835933500507/scratchpad/guida.png' }); await b.close(); console.log('ok'); })();
