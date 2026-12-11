#!/bin/bash
cd "$(dirname "$0")"; export NODE_PATH=$(npm root -g)
until grep -q ALL_DONE build/render.log; do sleep 15; done
rm -f build/seg/body30_l_1.mp4
run() { set -- $1; [ -s "$5" ] && { echo "skip $5"; return; }; node render.js video $1 $2 2 $3 $4 "$5.tmp.mp4" && mv "$5.tmp.mp4" "$5" && echo "done $5"; }
export -f run
cat jobs2.txt | xargs -P 4 -I{} bash -c 'run "{}"'
echo ALL2_DONE
