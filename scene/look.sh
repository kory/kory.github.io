#!/bin/bash
# scene/look.sh scene name seconds width height ["javascript, given s"]: photograph a scene, stopped at a time.
#   scene/look.sh seattle noon 20 1728 1080 "s.pokeAll(); s.wait(1)"            one second after clicking everything
#   scene/look.sh meadow night 20 1728 1000 "s.run('NIGHT.on = true; NIGHT.at = -99')"   run: anything at all, inside the scene
# Saves to $OUT (default: a temporary folder). Builds the preview first
cd "$(dirname "$0")" || exit 1; scene=$1; name=$2; OUT=${OUT:-${TMPDIR:-/tmp}/scene}; mkdir -p "$OUT"; deno run -A build.ts "$scene" --dev || exit 1
page=$scene/zz-$name.html; first=$(sed -n 's/.*"pages": *\["\([^"]*\)".*/\1/p' "$scene/scene.json"); script=$(sed -n 's/.*"out": *"\([^"]*\)".*/\1/p' "$scene/scene.json")
up=$(dirname "$first"); sed "s#href=\"\([a-z-]*\.css\)[^\"]*\"#href=\"$up/\1\"#; s#<script src=\"[^\"]*$(basename "$script")[^\"]*\">#<style>\\#view{transition:none}</style><script>window.onerror=m=>console.log('ERR '+m);SCENE_AT=$3;${TEST:+SCENE_TEST=1;Math.random=()=>.37;document.querySelectorAll=()=>[];}${6:+SCENE_SETUP=s=>\{$6\}}</script><script src=\"preview.js\">#" "$scene/$first" > "$page"
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless --user-data-dir="$OUT/z-$name" --no-first-run --window-size="$4,$5" --timeout=9000 --enable-logging=stderr --screenshot="$OUT/$name.png" "file://$PWD/$page" > "$OUT/$name.log" 2>&1 & P=$!
for _ in $(seq 80); do kill -0 $P 2>/dev/null || break; sleep .25; done; kill $P 2>/dev/null
grep CONSOLE "$OUT/$name.log" | sed 's/.*CONSOLE[^"]*//; s/, source.*//'; rm -rf "$OUT/z-$name" "$page"; echo "$OUT/$name.png"
