#!/bin/bash
# Did a clean-up change anything?   scene/same.sh seattle save    before it: remember what the scene looks like
#                                   scene/same.sh seattle         after it: compare
# Looks at 117 frames at three sizes, all three at the same time: quiet ones, ones after clicking everything, and night, rain, flood, past and bow (engine/dev.js). HOPS: something doesn't glide along with the ground when the view slides
cd "$(dirname "$0")" || exit 1; scene=$1; sizes=("1728 1080" "1440 900" "500 844"); kept=$(mktemp -d)
deno run -A build.ts "$scene" --dev || exit 1
for i in 0 1 2; do read -r w h <<< "${sizes[$i]}"; BUILT=1 TEST=1 WAIT=${WAIT:-50} ./look.sh "$scene" "same-$scene-$w" 20 "$w" "$h" | grep "HASH\|HOPS\|ERR\|Uncaught" > "$kept/$i" & done; wait
all=$(cat "$kept"/?); rm -r "$kept"; echo "$all" | grep HOPS | sort -u; now=$(echo "$all" | grep -v HOPS)
if [ "$(echo "$now" | grep -c HASH)" != 3 ]; then echo "NOT COMPARED: the scene didn't finish at every size"; echo "$now" | grep "ERR\|Uncaught"; exit 1; fi
if [ "$2" = save ]; then echo "$now" > "$scene/same.txt"; echo "saved"; elif [ "$now" = "$(cat "$scene/same.txt")" ]; then echo "the same"; else echo "different"; diff <(tr ' ' '\n' < "$scene/same.txt") <(echo "$now" | tr ' ' '\n') | grep -c '^>' | sed 's/$/ frames/'; echo "$now" | grep "ERR\|Uncaught"; exit 1; fi
