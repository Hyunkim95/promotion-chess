// PLATE=half width,height,middle puts the plate where layout.py says the words are.
// Pictures of the announcer's graphics: node calls.cjs [out] [w] [h] [kinds] [seconds into the call,...]
(async () => { const [, , o = '/tmp/calls', W = 960, H = 540, ks = '01234567', ts = '1.4'] = process.argv; require('fs').mkdirSync(o, { recursive: true }); const r = await require('./rig.cjs').open(+W, +H), g = r.g;
  for (const k of ks) for (const t of ts.split(',')) { g.input(3, 0, 0); r.skip(1 / 60); g.input(7, k < 6 ? +k : 0, 0); for (let i = 0; i < 40; i++) r.skip(1 / 60); g.input(12, 0, 0); if (process.env.TURN) g.input(0, +process.env.TURN, 0); g.input(13, +k, 0); if (process.env.PLATE) { const [a, b, y] = process.env.PLATE.split(','); g.input(14, +a, +b); g.input(15, +y, 2.8); } for (let i = 0; i < t * 60 - 1; i++) r.skip(1 / 60); r.frame(1 / 60); r.shot(`${o}/call-${k}-${t}.png`); if (k === ks[0]) console.log(r.text[9], r.gl.getError()); }
  process.exit(0); })();
