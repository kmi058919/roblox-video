// Render frames of an episode with headless Chromium (SwiftShader WebGL).
//   node render.js stills <ep> t1 t2 ...          -> stills/<ep>_<t>.jpg
//   node render.js full <ep> <t0> <t1> <out.mp4> [workers=4] [fps=30]
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const { spawn, execFileSync } = require('child_process');

const ROOT = __dirname;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.ttf': 'font/ttf' };
function serve() {
  return new Promise(res => {
    const srv = http.createServer((q, r) => {
      const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
      if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
      r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' });
      fs.createReadStream(f).pipe(r);
    }).listen(0, () => res(srv));
  });
}

async function openPage(browser, port, ep) {
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  page.on('console', m => { if (m.type() === 'error') console.error('[page]', m.text()); });
  let err = null;
  page.on('pageerror', e => { console.error('[pageerror]', e.message); err = e; });
  await page.goto(`http://127.0.0.1:${port}/index.html?ep=${ep}`);
  for (let i = 0; i < 600 && !err; i++) { if (await page.evaluate('window.ready === true')) return page; await page.waitForTimeout(200); }
  throw err || new Error('page did not become ready');
  return page;
}
const frame = async (page, t) => Buffer.from((await page.evaluate(t => window.renderFrame(t), t)).split(',')[1], 'base64');

(async () => {
  const [mode, ep, ...args] = process.argv.slice(2);
  const srv = await serve(); const port = srv.address().port;
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  try {
    if (mode === 'stills') {
      fs.mkdirSync(path.join(ROOT, 'stills'), { recursive: true });
      const page = await openPage(browser, port, ep);
      for (const a of args) {
        const t = parseFloat(a), t0 = Date.now();
        fs.writeFileSync(path.join(ROOT, 'stills', `${ep}_${a}.jpg`), await frame(page, t));
        console.log(`t=${a} ${(Date.now() - t0)}ms`);
      }
    } else if (mode === 'full') {
      const [t0, t1, out, workers = 4, fps = 30] = args;
      const n = Math.ceil((t1 - t0) * fps), W = +workers;
      const per = Math.ceil(n / W);
      const parts = [];
      const start = Date.now();
      let done = 0;
      await Promise.all([...Array(W)].map(async (_, w) => {
        const a = w * per, b = Math.min(n, a + per);
        if (a >= b) return;
        const file = path.join(ROOT, `.part${w}.mp4`); parts[w] = file;
        const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-',
          '-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-pix_fmt', 'yuv420p', file], { stdio: ['pipe', 'inherit', 'inherit'] });
        const page = await openPage(browser, port, ep);
        for (let i = a; i < b; i++) {
          const buf = await frame(page, +t0 + i / fps);
          if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
          if (++done % 60 === 0) {
            const el = (Date.now() - start) / 1000;
            console.log(`${done}/${n} frames, ${el.toFixed(0)}s elapsed, eta ${(el / done * (n - done)).toFixed(0)}s`);
          }
        }
        ff.stdin.end();
        await new Promise(r => ff.on('close', r));
      }));
      const list = path.join(ROOT, '.parts.txt');
      fs.writeFileSync(list, parts.filter(Boolean).map(p => `file '${p}'`).join('\n'));
      execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', out]);
      parts.filter(Boolean).forEach(p => fs.unlinkSync(p)); fs.unlinkSync(list);
      console.log(`wrote ${out} in ${((Date.now() - start) / 1000).toFixed(0)}s`);
    }
  } finally { await browser.close(); srv.close(); }
})();
