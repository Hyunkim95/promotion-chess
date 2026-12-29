#!/bin/bash
# Every screen at phone sizes, side by side in one go.  layouts.sh [out folder]
D=$(cd "$(dirname "$0")" && pwd); O=${1:-/tmp/lay}; mkdir -p $O; P=$D/../web/page.html
g(){ local f=/tmp/g$1/tell-${2}.png; [ -f $f ] && echo $f; }
while read n w h s t safe; do echo "$O/$n.png $w $h $s $(g $w $t) $safe"; done <<X | xargs -P 4 -L 1 python3 $D/layout.py $P
land 844 390 play-teach 0 47,47,0,21
land-red 844 390 play-red 3 47,47,0,21
port 390 844 play-teach 0 0,0,47,34
port-red 390 844 play-red 3 0,0,47,34
se 667 375 play 0 0,0,0,0
title-land 844 390 title 5 47,47,0,21
title-port 390 844 title 5 0,0,47,34
title-se 667 375 title 5 0,0,0,0
pause-land 844 390 pause 5 47,47,0,21
pause-port 390 844 pause 5 0,0,47,34
small-port 360 640 play 0 0,0,0,0
title-small 360 640 title 5 0,0,0,0
pause-se 667 375 pause 5 0,0,0,0
mouse 1280 720 play-mouse 0 0,0,0,0
title-mouse 1280 720 title-mouse 5 0,0,0,0
X
