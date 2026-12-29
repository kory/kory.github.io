#!/bin/bash
# Did a clean-up change anything?   scene/same.sh seattle save    before it: remember what the scene looks like
#                                   scene/same.sh seattle         after it: compare
# Looks at 97 frames at three sizes, most of them after clicking everything (engine/dev.js). HOPS: something doesn't glide along with the ground when the view slides
cd "$(dirname "$0")" || exit 1; scene=$1; now=$(for size in "1728 1080" "1440 900" "500 844"; do set -- $size; TEST=1 ./look.sh "$scene" "same-$scene-$1" 20 "$1" "$2" | grep "HASH\|HOPS\|ERR\|Uncaught"; done); echo "$now" | grep HOPS | sort -u; now=$(echo "$now" | grep -v HOPS)
if [ "$2" = save ]; then echo "$now" > "$scene/same.txt"; echo "saved"; elif [ "$now" = "$(cat "$scene/same.txt")" ]; then echo "the same"; else echo "different"; diff <(tr ' ' '\n' < "$scene/same.txt") <(echo "$now" | tr ' ' '\n') | grep -c '^>' | sed 's/$/ frames/'; echo "$now" | grep "ERR\|Uncaught"; fi
