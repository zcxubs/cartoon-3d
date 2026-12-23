// Gambar karakter 2D (engine/schar.js, sama persis dengan versi three.js) jadi PNG transparan untuk Blender.
// node blender/chars.cjs <folder-keluaran>
const fs = require('fs'), path = require('path');
const puppeteer = require(path.join(__dirname, '../engine/node_modules/puppeteer-core'));
const CHROME = process.env.CHROME || ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].find(f => fs.existsSync(f));
const out = path.resolve(process.argv[2] || 'out');
(async () => {
  const b = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--no-sandbox'] }), p = await b.newPage();
  const src = fs.readFileSync(path.join(__dirname, '../engine/schar.js'), 'utf8').replace(/^export /gm, '');
  await p.setContent('<canvas></canvas>'); await p.addScriptTag({ content: src + '\nwindow.L={drawChar,CW,CH,RAKA};' });
  const poses = { raka: { eyes: 'dot', mouth: 'smile', brow: 0.2, shoeL: '#2f7fd8', shoeR: '#2f7fd8' } };
  fs.mkdirSync(out, { recursive: true });
  for (const [name, S] of Object.entries(poses)) {
    const url = await p.evaluate(S => { const c = document.querySelector('canvas'), { drawChar, CW, CH, RAKA } = window.L; c.width = CW; c.height = CH; const g = c.getContext('2d'); g.clearRect(0, 0, CW, CH); drawChar(g, RAKA, S); return c.toDataURL('image/png'); }, S);
    fs.writeFileSync(path.join(out, name + '.png'), Buffer.from(url.split(',')[1], 'base64')); console.log('karakter', name);
  }
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
