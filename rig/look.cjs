(async () => { const r = await require('./rig.cjs').open(960, 540); const o = process.argv[2] || '/tmp/shots'; require('fs').mkdirSync(o, { recursive: true });
  let T = Date.now(); for (let i = 0; i < 3; i++) r.frame(1 / 60); console.log('frame ms', (Date.now() - T) / 3, 'err', r.gl.getError()); r.shot(o + '/title.png');
  r.g.input(3, 0, 0); r.frame(1 / 60); r.frame(1 / 60); r.shot(o + '/pawn.png'); console.log(r.text); })();
