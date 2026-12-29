// Pictures of chosen moments: node stills.cjs title|kill|king|win|start [rank] [out]
(async () => { const [what, rank = 2, out = '/tmp/shots/' + what + '.png'] = process.argv.slice(2); const r = await require('./rig.cjs').open(1280, 720); const g = r.g, draw = () => { r.frame(1 / 60); r.shot(out); };
  if (what === 'title') { for (let i = 0; i < 900; i++) r.skip(1 / 60); return draw(); }
  g.input(3, 0, 0); if (what === 'start') { for (let i = 0; i < 150; i++) r.skip(1 / 60); return draw(); }
  g.input(7, +rank, 0); const play = require('./player.cjs').make(r, { react: 0.1, err: 0.02 }); let s, best = 0;
  const men = i => s.subarray(8 + i * 8, 16 + i * 8);
  if (what === 'kill') { let last = 0, n = 0; for (let i = 0; i < 9000; i++) { s = play(1 / 60); if (s[8] && s[9] !== +rank) g.input(7, +rank, 0); if (s[8] && s[3] > last + 9 && s[7] > 0 && i > 200) { for (let k = 0; k < 9; k++) r.skip(1 / 60); draw(); return; } last = s[3]; r.skip(1 / 60); } }
  if (what === 'fall') { for (let i = 0; i < 9000; i++) { s = r.probe(); if (!s[8]) { for (let k = 0; k < 40; k++) r.skip(1 / 60); return draw(); } r.skip(1 / 60); } }
  if (what === 'king') { for (let i = 0; i < 20000; i++) { s = play(1 / 60); if (s[0] === 2) g.input(3, 0, 0); if (s[8] && s[9] >= 5) g.input(7, 1, 0); if (s[8] && s[13] === 0) for (let j = 1; j < 12; j++) { const m = men(j), dx = m[2] - s[10], dz = m[3] - s[11], d = Math.hypot(dx, dz), a = Math.atan2(dx, -dz) - s[12]; if (m[0] && m[1] === 5 && d > 5 && d < 10 && Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < 0.4) return draw(); } r.skip(1 / 60); } }
  if (what === 'win') { g.input(7, 5, 2); for (let i = 0; i < 40000; i++) { s = play(1 / 60); if (s[0] === 2) break; if (s[9] !== 5) g.input(7, 5, 2); r.skip(1 / 60); } for (let i = 0; i < 84; i++) r.skip(1 / 60); draw(); } })();
