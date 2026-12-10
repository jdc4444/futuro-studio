#!/bin/sh
# Rebuild everything the chip ladder ships, from the fetched layout.
#   sh scripts/chip-ladder/build.sh <python with klayout> <download dir> <work dir>
# Needs: python 3 with the `klayout` package (pip install klayout), node >= 22.
set -eu
PY=${1:?python}; D=${2:?download dir}; WORK=${3:?work dir}
HERE=$(cd "$(dirname "$0")" && pwd); PUB="$HERE/../../public/dao"
mkdir -p "$WORK" "$PUB/chip-ladder"
# The counter as hardened by LibreLane is committed under counter/librelane/
# (rerun it with: librelane --dockerized counter/librelane/config.json, with
# dao_counter4.v beside the config). The second wiring is made here:
BS="$HERE/counter/by-script"
"$PY" "$BS/place_route.py" "$D/cells" "$HERE/counter/dao_counter4.v" "$BS/dao_counter4.gds" "$BS/place_route.json"
"$PY" "$HERE/build_chips.py" cpu "$D/tt06_tinyqv/tt_um_MichaelBell_tinyQV.gds" "$D/tt06_tinyqv/tt_um_MichaelBell_tinyQV.v" \
  "$PUB/chip-ladder" "$WORK/cpu_embed.json" "TinyQV · RISC-V CPU" \
  "TinyTapeout/tinytapeout-06 projects/tt_um_MichaelBell_tinyQV (Apache-2.0, Michael Bell)"
"$PY" "$HERE/build_chips.py" gpu "$D/ttsky25b_gpu/tt_um_pongsagon_tinygpu_v2.oas" "$D/ttsky25b_gpu/tt_um_pongsagon_tinygpu_v2.v" \
  "$PUB/chip-ladder" "$WORK/gpu_embed.json" "Tiniest GPU V2" \
  "TinyTapeout/tinytapeout-sky-25b projects/tt_um_pongsagon_tinygpu_v2 (Apache-2.0, Matt Pongsagon)"
"$PY" "$HERE/build_small.py" "$D/cells" "$HERE/counter/librelane" "$BS/dao_counter4.gds" "$BS/place_route.json" "$PUB/chip-ladder-data.js" \
  "$WORK/cpu_embed.json" "$WORK/gpu_embed.json"
cp "$HERE/counter/librelane/dao_counter4.gds" "$PUB/chip-ladder/dao_counter4.gds"
node "$HERE/check.mjs"
