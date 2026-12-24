// node render-classroom.cjs <out.mp4> <w> <h> <fps> [still-seconds...]
// No stills given -> full video (silent; tools/make_sfx.py + mux add the sound). Stills -> out/still-<t>.jpg
const http = require('http'), fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const puppeteer = require('puppeteer-core');
const ROOT = __dirname, [, , OUT = 'out/classroom.mp4', w = '1080', h = '1920', fps = '30', ...stills] = process.argv;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.otf': 'font/otf' };
const CHROME = process.env.CHROME || ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(f => fs.existsSync(f));
(async () => {
  const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0);
  const port = srv.address().port;
  const browser = await puppeteer.launch({ protocolTimeout: 900000, executablePath: CHROME, headless: 'new', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl'] });
  const page = await browser.newPage();
  page.on('pageerror', e => console.log('PAGE ERROR', e.message)); page.on('console', m => { const t = m.text(); if (!/GPU stall|swiftshader|Automatic fallback/i.test(t)) console.log('console:', t); });
  page.on('response', r => { if (r.status() >= 400) console.log('HTTP', r.status(), r.url()); });
  await page.goto(`http://127.0.0.1:${port}/${process.env.PAGE || 'classroom.html'}?w=${w}&h=${h}${process.env.XQ || ''}`);
  await page.waitForFunction('window.ready', { timeout: 300000 });
  const outDir = path.join(ROOT, path.dirname(OUT)); fs.mkdirSync(outDir, { recursive: true });
  if (stills.length) {
    for (const s of stills) { const d = await page.evaluate(t => window.frame(t), +s); fs.writeFileSync(path.join(outDir, `still-${s}.jpg`), Buffer.from(d.split(',')[1], 'base64')); console.log('still', s); }
  } else if (process.env.FRAMES_DIR) {
    // sharded CI mode: this job renders one contiguous block of frames to JPEG files; the assemble job stitches all blocks
    const dur = await page.evaluate(() => window.DUR), n = Math.round(dur * +fps), cnt = +(process.env.SHARD_COUNT || 1), idx = +(process.env.SHARD_INDEX || 0);
    const from = Math.ceil(idx * n / cnt), to = Math.ceil((idx + 1) * n / cnt), fdir = path.join(ROOT, process.env.FRAMES_DIR); fs.mkdirSync(fdir, { recursive: true }); const t0 = Date.now();
    for (let f = from; f < to; f++) { const d = await page.evaluate(t => window.frame(t), f / +fps); fs.writeFileSync(path.join(fdir, `f${String(f).padStart(5, '0')}.jpg`), Buffer.from(d.split(',')[1], 'base64')); if ((f - from) % 10 === 0) console.log(`shard ${idx}/${cnt}: frame ${f} (${f - from + 1}/${to - from})`); }
    console.log(`shard ${idx}: frames ${from}..${to - 1} of ${n} in ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  } else {
    const dur = await page.evaluate(() => window.DUR), n = Math.round(dur * +fps), t0 = Date.now();
    const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', fps, '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-crf', '18', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', path.join(ROOT, OUT)]);
    const done = new Promise(r => ff.on('close', r));
    for (let f = 0; f < n; f++) { const d = await page.evaluate(t => window.frame(t), f / +fps); if (!ff.stdin.write(Buffer.from(d.split(',')[1], 'base64'))) await new Promise(r => ff.stdin.once('drain', r)); if (f % 15 === 0) process.stdout.write(`\r${f}/${n}`); }
    ff.stdin.end(); await done; console.log(`\n${n} frames in ${((Date.now() - t0) / 1000).toFixed(0)}s -> ${OUT}`);
  }
  await browser.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
