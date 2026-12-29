#!/bin/bash
# scene/look.sh name seconds width height ["javascript for SCENE_SETUP, given s"]: photograph the page with the scene stopped at a time.
# Saves to $OUT (default: a temporary folder). Build first with: deno run -A scene/build.ts --dev
cd "$(dirname "$0")/.." || exit 1; OUT=${OUT:-${TMPDIR:-/tmp}/scene}; mkdir -p "$OUT"; page=scene/zz-$1.html
sed "s#href=\"style.css[^\"]*\"#href=\"../style.css\"#; s#<script src=\"seaview.js[^\"]*\">#<style>\\#view{transition:none}</style><script>window.onerror=m=>console.log('ERR '+m);SCENE_AT=$2;${5:+SCENE_SETUP=s=>\{$5\}}</script><script src=\"preview.js\">#" index.html > "$page"
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless --user-data-dir="$OUT/z-$1" --no-first-run --window-size="$3,$4" --timeout=4000 --enable-logging=stderr --screenshot="$OUT/$1.png" "file://$PWD/$page" > "$OUT/$1.log" 2>&1 & P=$!
for _ in $(seq 60); do kill -0 $P 2>/dev/null || break; sleep .25; done; kill $P 2>/dev/null
grep CONSOLE "$OUT/$1.log" | sed 's/.*CONSOLE[^"]*//; s/, source.*//'; rm -rf "$OUT/z-$1" "$page"; echo "$OUT/$1.png"
