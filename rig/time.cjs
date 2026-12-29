(async () => { const r = await require('./rig.cjs').open(+process.argv[2] || 960, +process.argv[3] || 540); r.g.input(3, 0, 0); const env = null;
 for (let i = 0; i < 3; i++) { const T = Date.now(); r.frame(1 / 60); r.finish(); console.log('frame', Date.now() - T); } 
 for (let i=0;i<600;i++) r.skip(1/60); for (let i = 0; i < 2; i++) { const T = Date.now(); r.frame(1 / 60); r.finish(); console.log('frame later', Date.now() - T, 'shards', r.probe()[3]); } })();
