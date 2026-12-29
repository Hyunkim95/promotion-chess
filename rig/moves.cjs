// Pictures of the roll, the block and the stun: node moves.cjs [out] [w] [h]
(async () => { const o = process.argv[2] || '/tmp/shots', W = +process.argv[3] || 640, H = +process.argv[4] || 360; require('fs').mkdirSync(o, { recursive: true }); const r = await require('./rig.cjs').open(W, H), g = r.g;
  const set = (me, kind, st) => { g.input(3, 0, 0); r.skip(1 / 60); g.input(7, me, 0); for (let i = 0; i < 50; i++) r.skip(1 / 60); g.input(1, 0, 0); g.input(12, kind, st); }, go = n => { for (let i = 0; i < n; i++) r.skip(1 / 60); }, draw = f => { r.frame(1 / 240); r.shot(`${o}/${f}.png`); };
  const only = process.argv[5] || 'abcd';
  if (only.includes('a')) for (const k of [0, 3, 5]) for (const t of [5, 13, 21]) { set(0, k, 4); go(t); draw(`bot-roll-${k}-${t}`); }
  if (only.includes('b')) for (const k of [0, 4]) for (const st of [5, 7]) { set(0, k, st); go(6); draw(`bot-${st === 5 ? 'block' : 'stun'}-${k}`); }
  if (only.includes('c')) for (const [n, x, y] of [['fwd', 0, 1], ['right', 1, 0], ['back', 0, 0]]) for (const t of [4, 10, 16, 23]) { set(0, 0, 0); g.input(1, x, y); r.skip(1 / 60); g.input(8, 0, 0); go(t); draw(`my-roll-${n}-${t}`); }
  if (only.includes('d')) for (let k = 0; k < 6; k++) { set(k, 0, 0); r.skip(1 / 60); g.input(9, 0, 0); go(7); draw(`my-block-${k}`); }
  if (only.includes('e')) for (let k = 0; k < 6; k++) { set(0, k, 1); go(1); let n = 0, s; for (; n < 90; n++) { s = r.probe(); if (s[13 + 8] === 2 || s[104] < 0.16) break; r.skip(1 / 60); } draw(`tell-${k}`); }
  // The moment a block works, a kill of a stunned foe, and a real match with rolls in it.
  if (only.includes('f')) for (const [me, k] of [[0, 1], [2, 5]]) { set(me, k, 1); let i = 0, s; for (; i < 200; i++) { s = r.probe(); if (s[104] < 0.12) { g.input(9, 0, 0); r.skip(1 / 60); r.skip(1 / 60); } if (s[109] > 0) break; r.skip(1 / 60); } go(3); draw(`parry-${me}-${k}`); go(34); draw(`after-${me}-${k}`); console.log('blocked', s[109]); }
  if (only.includes('g')) { set(0, 3, 1); go(24); draw('rook-windup'); set(0, 2, 1); r.g.input(12, 2, 1); go(20); draw('bishop-windup'); }
  console.log(r.text[8]); process.exit(0); })();
