// node render.js stills <cut> <o:l|v> <scale> t1 t2 ...    -> build/stills/<cut>_<o>_<t>.png
// node render.js video  <cut> <o> <scale> <f0> <f1> <out.mp4> -> frames [f0,f1) encoded (x264 crf 14, yuv420p)
// node render.js events <cut>                                -> build/events_<cut>.json (sfx ticks/hits per frame)
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs');
const FPS = 30;
const [mode, cut, o = 'l', scaleS = '1', ...rest] = process.argv.slice(2);
const scale = parseFloat(scaleS); const V = o === 'v';
(async () => {
  const b = await chromium.launch({ args: ['--disable-gpu-vsync', '--font-render-hinting=none', '--force-color-profile=srgb'] });
  const p = await b.newPage({ viewport: V ? { width: 1080, height: 1920 } : { width: 1920, height: 1080 }, deviceScaleFactor: scale });
  p.on('pageerror', (e) => console.error('PAGEERR', e.message));
  await p.goto('file://' + __dirname + `/film.html?cut=${cut}&o=${o}`);
  await p.evaluate(() => window.ready);
  const cdp = await p.context().newCDPSession(p);
  const vw = V ? 1080 : 1920, vh = V ? 1920 : 1080;
  const shot = async () => Buffer.from((await cdp.send('Page.captureScreenshot', { format: 'png', optimizeForSpeed: true, clip: { x: 0, y: 0, width: vw, height: vh, scale } })).data, 'base64');
  if (mode === 'stills') {
    fs.mkdirSync('build/stills', { recursive: true });
    for (const ts of rest) { await p.evaluate((t) => renderFrame(t), parseFloat(ts)); await p.waitForTimeout(30); fs.writeFileSync(`build/stills/${cut}_${o}_${ts}.png`, await shot()); }
  } else if (mode === 'events') {
    const dur = await p.evaluate(() => CUT.dur); const ev = [];
    for (let f = 0; f < Math.round(dur * FPS); f++) { const r = await p.evaluate((t) => renderFrame(t), f / FPS); if (r.tick || r.hit) ev.push({ t: +(f / FPS).toFixed(3), tick: r.tick, hit: r.hit, scene: r.scene }); }
    fs.writeFileSync(`build/events_${cut}.json`, JSON.stringify(ev));
  } else if (mode === 'video') {
    const [f0, f1, out] = [parseInt(rest[0]), parseInt(rest[1]), rest[2]];
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', '-',
      '-c:v', 'libx264', '-preset', 'medium', '-crf', '14', '-pix_fmt', 'yuv420p', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-threads', '2', out], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let f = f0; f < f1; f++) {
      await p.evaluate((t) => renderFrame(t), f / FPS);
      const buf = await shot();
      if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
    }
    ff.stdin.end(); await new Promise((r) => ff.on('close', r));
  }
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
