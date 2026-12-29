#!/bin/bash
# matches.sh [per process] [guard] [processes] [react] [err]: matches side by side, one line of numbers
N=${1:-6}; G=${2:-human}; P=${3:-4}; D=$(cd "$(dirname "$0")" && pwd)
for p in $(seq $P); do node $D/match.cjs $N ${4:-0.22} ${5:-0.05} $G | tail -1 & done | node -e '
const a = require("fs").readFileSync(0, "utf8").trim().split("\n").filter(l => l[0] === "[").flatMap(l => JSON.parse(l)), t = a.map(x => x.secs).sort((x, y) => x - y), av = k => (a.reduce((s, x) => s + x[k], 0) / a.length).toFixed(1), c = a.reduce((s, x) => s + x.crowned, 0);
console.log(process.argv[1], a.length + " matches", "shortest", t[0], "quarter", t[t.length >> 2], "middle", t[t.length >> 1], "three quarters", t[t.length * 3 >> 2], "longest", t[t.length - 1], "| unfinished at 600 s", a.filter(x => !x.done).length, "| player won", a.filter(x => x.done && x.winner === 0).length, "| kings crowned per match", (c / a.length).toFixed(1), "kings who won", Math.round(100 * a.filter(x => x.done).length / c) + "%", "| deaths", av("deaths"), "blocks", av("blocks"), "rolls", av("rolls"))' $G
