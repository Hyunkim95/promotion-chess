#!/bin/bash
# grid.sh "1, 1, 2, 2, 3, 3" ... : bot matches and stand-in player matches per set of counts, side by side
one(){ N="$1"; K=$(echo "$N"|tr -dc 0-9); W=/tmp/grid/$K; mkdir -p $W; rm -f $W/me.txt $W/bots.txt; cp -r ~/game/{src,web,rig,package.blood,build.sh,test.sh,pack.mjs} $W/; mkdir -p $W/out; sed -i "s/NEEDS: \[u32; 6\] = \[.*\]/NEEDS: [u32; 6] = [$N]/" $W/src/game.blood
 (cd $W; TMPDIR=$W/t; mkdir -p $TMPDIR; TMPDIR=$W/t timeout 55 ./test.sh ~/tune/balance_tests.blood > bots.txt 2>&1; ./build.sh >build.txt 2>&1 && timeout 50 node rig/match.cjs 14 > me.txt 2>&1); }
export -f one; printf '%s\n' "$@" | xargs -P 4 -I{} bash -c 'one "{}"'
for N in "$@"; do K=$(echo "$N"|tr -dc 0-9); python3 -I - "$N" /tmp/grid/$K <<'P'
import re,sys
n,d=sys.argv[1:];b=[int(x) for x in re.findall(r'match \d+: (\d+) s',open(d+'/bots.txt').read())];m=[[int(v) for v in re.findall(r'\u2502\s+(\d+)\s+(?=\u2502)',l+' ')] for l in open(d+'/me.txt') if re.match(r'\u2502 \d',l)]
t=sorted(x[1] for x in m if len(x)>2);print(n,'| bots only',sorted(b),'| with player',t,'median',t[len(t)//2] if t else '-','| kings killed per match',sorted(int(x) for x in re.findall(r'kings lost (\d+)',open(d+'/bots.txt').read())),'won',sum(x[2]==0 for x in m if len(x)>2),'of',len(m))
P
done
