// Runs the finished page's own script in a pretend page (jsdom), with real WebGL drawing behind the canvas.
const fs = require('fs'), path = require('path'), NM = process.env.RIG_MODULES || path.join(process.env.HOME, 'rig/node_modules');
const { JSDOM, VirtualConsole } = require(NM + '/jsdom');
(async () => {
  let html = fs.readFileSync(path.join(__dirname, '../out/index.html'), 'utf8').replace(/<script type="module">([\s\S]*)<\/script>/, (_, s) => `<script>(async () => {${s}\n})();</script>`);
  const vc = new VirtualConsole(), errs = []; for (const k of ['error', 'jsdomError', 'warn']) vc.on(k, (...a) => errs.push(a.map(x => x && x.stack || String(x)).join(' ').slice(0, 400)));
  const gl = require(NM + '/gl')(480, 270, { antialias: false, preserveDrawingBuffer: true }, { contextType: 'webgl2' }); let now = 0; const q = []; let lockTarget = null;
  const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc, url: 'https://example.com/', beforeParse(w) {
    w.HTMLCanvasElement.prototype.getContext = () => gl; w.WebAssembly = WebAssembly; w.matchMedia = () => ({ matches: false }); w.requestAnimationFrame = f => q.push(f); w.TextDecoder = TextDecoder; w.Uint8Array = Uint8Array; w.Float32Array = Float32Array; w.Uint32Array = Uint32Array; w.innerWidth = 480; w.innerHeight = 270;
    if (process.env.NOLOCK) w.HTMLCanvasElement.prototype.requestPointerLock = () => Promise.reject(Error('no')); else w.HTMLCanvasElement.prototype.requestPointerLock = function () { lockTarget = this; Object.defineProperty(w.document, 'pointerLockElement', { value: this, configurable: true }); w.document.dispatchEvent(new w.Event('pointerlockchange')); return Promise.resolve(); };
    w.document.exitPointerLock = () => { Object.defineProperty(w.document, 'pointerLockElement', { value: null, configurable: true }); w.document.dispatchEvent(new w.Event('pointerlockchange')); }; } });
  const w = dom.window, d = w.document, $ = i => d.getElementById(i), step = n => { for (let i = 0; i < n; i++) { const f = q.shift(); now += 1000 / 60; f(now); } };
  for (let i = 0; i < 400 && $('play').hidden; i++) await new Promise(r => setTimeout(r, 25));
  console.log('play button shown', !$('play').hidden); step(2); $('play').click(); await new Promise(r => setTimeout(r, 5)); step(2);
  console.log('hud', !$('hud').hidden, 'title gone', $('title').hidden, '| rank:', $('rank').textContent.trim(), '| board:', [...$('board').children].map(x => x.textContent).join(' / '), '| tags', $('tags').children.length, '| say', $('say').textContent.trim(), $('say').className);
  const key = (t, c) => w.dispatchEvent(new w.KeyboardEvent(t, { code: c, bubbles: true })); const p0 = $('tags').firstChild?.style.transform; key('keydown', 'KeyW'); step(3); key('keyup', 'KeyW'); console.log('walking moves the view', p0 !== $('tags').firstChild?.style.transform);
  w.dispatchEvent(new w.MouseEvent('mousedown', { button: 0, bubbles: true })); step(1); w.dispatchEvent(new w.MouseEvent('mouseup'));
  d.exitPointerLock(); console.log('esc pauses', !$('pause').hidden); $('go').click(); console.log('resumes', $('pause').hidden); step(1); console.log('hint', $('hint').hidden ? '-' : $('hint').textContent);
  // Fall from queen to pawn: the player stands still at a high rank until somebody gets them.
  w.game.input(7, 4, 1); w.game.input(4, 0, 0); step(1); let fell = false; for (let i = 0; i < 60 * 60 && !fell; i++) { w.game.ex.bc_skip(w.game.h, 1 / 60); if (i % 20 === 0) { const pp = w.game.ex.blood_alloc(416, 16) >>> 0; w.game.ex.bc_probe(w.game.h, pp, 104); const f = new Float32Array(w.game.mem.buffer, pp, 16).slice(); w.game.ex.blood_free(pp, 416); fell = f[8] === 0; if (f[0] !== 1) break; } }
  step(1); console.log('fell', fell, '| say:', $('say').textContent.trim(), '|', $('say').className, '| rank:', $('rank').textContent.trim(), $('rank').className); for (let i = 0; i < 170; i++) w.game.ex.bc_skip(w.game.h, 1 / 60); step(1); console.log('back:', $('rank').textContent.trim(), '| say:', $('say').className);
  // Wait for kings, turn right round, and read the markers.
  const show = () => [...$('kings').children].filter(k => !k.hidden).map(k => k.className + ' ' + k.textContent + ' ' + k.style.transform + ' ' + k.style.getPropertyValue('--a')).join(' || '); let shown = 0;
  $('again').click(); for (let i = 0; i < 60 * 300 && shown < 3; i++) { w.game.ex.bc_skip(w.game.h, 1 / 60); if (i % 15) continue; step(1); if ($('end').hidden === false) { $('again').click(); step(1); continue; } if (!$('hunt').hidden) { shown++; console.log('hunt:', $('hunt').textContent, '| say:', $('say').className.includes('on') ? $('say').textContent.trim() : '-'); for (let q = 0; q < 4; q++) { console.log('   ', show()); w.game.input(0, Math.PI / 2, 0); step(1); } for (let q = 0; q < 240; q++) w.game.ex.bc_skip(w.game.h, 1 / 60); } }
  $('again').click(); step(1); w.game.input(7, 5, 1); step(1); console.log('as king:', $('hunt').textContent, $('hunt').className);
  // Finish a match quickly.
  w.game.input(7, 5, 2); w.game.input(6, 1, 0); for (let i = 0; i < 60 * 400; i++) { w.game.ex.bc_skip(w.game.h, 1 / 60); if (i % 60 === 0) { const pp = w.game.ex.blood_alloc(416, 16) >>> 0; w.game.ex.bc_probe(w.game.h, pp, 104); const m = new Float32Array(w.game.mem.buffer, pp, 1)[0]; w.game.ex.blood_free(pp, 416); if (m === 2) break; } }
  for (let i = 0; i < 150; i++) w.game.ex.bc_skip(w.game.h, 1 / 60); step(1); console.log('end:', !$('end').hidden, $('end').className, '|', $('end').textContent.trim()); $('again').click(); step(1); console.log('again', !$('hud').hidden, $('end').hidden, $('rank').textContent.trim());
  console.log('errors', errs.length, errs.slice(0, 5)); process.exit(0);
})();
