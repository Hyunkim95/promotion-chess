// Runs the real build outside a browser: same WebAssembly, same shim, WebGL 2 through the `gl` package (software drawing).
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const root = path.join(__dirname, '..'), NM = process.env.RIG_MODULES || path.join(process.env.HOME, 'rig/node_modules');
exports.open = async (w, h) => {
  const src = fs.readFileSync(root + '/web/shim.js', 'utf8'); const { makeGame } = await import('data:text/javascript;base64,' + Buffer.from(src).toString('base64'));
  const gl = require(NM + '/gl')(w, h, { antialias: false, preserveDrawingBuffer: true }, { contextType: 'webgl2' });
  if (process.env.FROM) { const old = gl.shaderSource; gl.shaderSource = function (h, t) { return old.call(this, h, t.replace(process.env.FROM, process.env.TO)); }; }
  const text = {}, plays = {}, samples = {};
  const g = makeGame({ gl, module: new WebAssembly.Module(fs.readFileSync(root + '/out/game.wasm')), onText: (i, s) => { text[i] = s; }, audio: { sample: (i, v, r) => { samples[i] = v; }, play: (i) => { plays[i] = (plays[i] || 0) + 1; } } });
  let n = 0, T = Date.now(); while ((n = g.step()) !== 1000); console.log('start-up', Date.now() - T, 'ms, GL error', gl.getError());
  const shot = f => { const b = new Uint8Array(w * h * 4); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, b); png(f, w, h, b); };
  const pp = g.ex.blood_alloc(8 * 14 * 4, 16) >>> 0, probe = () => { g.ex.bc_probe(g.h, pp, 112); return new Float32Array(g.mem.buffer, pp, 112).slice(); };
  const px = new Uint8Array(4), finish = () => { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); };
  return { finish, skip: dt => g.ex.bc_skip(g.h, dt), g, gl, shot, text, plays, samples, probe, frame: dt => g.frame(dt, w, h), w, h };
};
exports.png = (...a) => png(...a);
const crcT = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
function png(f, w, h, b) { const raw = Buffer.alloc((w * 3 + 1) * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let c = 0; c < 3; c++) raw[y * (w * 3 + 1) + 1 + x * 3 + c] = b[((h - 1 - y) * w + x) * 4 + c];
  const ch = (t, d) => { const q = Buffer.concat([Buffer.from(t), d]); let c = 0xffffffff; for (const v of q) c = crcT[(c ^ v) & 255] ^ (c >>> 8); const o = Buffer.alloc(8); o.writeUInt32BE(d.length); const e = Buffer.alloc(4); e.writeUInt32BE((c ^ 0xffffffff) >>> 0); return Buffer.concat([o.subarray(0, 4), q, e]); };
  const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 2; fs.writeFileSync(f, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), ch('IHDR', ih), ch('IDAT', zlib.deflateSync(raw)), ch('IEND', Buffer.alloc(0))])); }
