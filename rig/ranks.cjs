(async () => { const ks = (process.argv[2] || '012345').split('').map(Number); const r = await require('./rig.cjs').open(800, 450); const o = '/tmp/shots';
  const draw = f => { r.frame(1 / 60); r.shot(f); };
  for (const k of ks) { r.g.input(3, 0, 0); r.g.input(7, k, 0); const play = require('./player.cjs').make(r); let a = 0, b = 0, s;
    for (let i = 0; i < 6000 && !(a && b); i++) { s = play(1 / 60); if (s[8] && s[9] > k) r.g.input(7, k, 0); const st = s[13];
      if (!a && i > 200 && s[8] && s[9] === k && st === 0 && s[5] > 0) { a = 1; draw(`${o}/r${k}a.png`); } else if (!b && i > 260 && s[8] && s[9] === k && st === 2) { for (let q = 0; q < (k === 1 ? 26 : k === 0 ? 5 : 7); q++) r.skip(1 / 60); draw(`${o}/r${k}b.png`); b = 1; } else r.skip(1 / 60); } console.log(k, a, b, [...s.slice(0, 16)].map(x => +x.toFixed(1)).join()); } })();
