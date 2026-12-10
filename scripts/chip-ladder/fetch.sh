#!/bin/sh
# Fetch the open layout the chip ladder is built from, at pinned commits.
# Nothing fetched here is committed to this repository; build_small.py and
# build_chips.py turn it into the compact files under public/dao/.
#   sh scripts/chip-ladder/fetch.sh <download dir>
set -eu
D=${1:?download dir}
mkdir -p "$D/cells" "$D/tt06_tinyqv" "$D/ttsky25b_gpu"

# SKY130 standard cells (high-density library). Apache-2.0, (c) The SkyWater PDK Authors.
C=https://raw.githubusercontent.com/google/skywater-pdk-libs-sky130_fd_sc_hd/ac7fb61f06e6470b94e8afdf7c25268f62fbd7b1
curl -sfL -o "$D/cells/LICENSE" "$C/LICENSE"
for c in inv_1 nand2_1 xor2_1 ha_1 fa_1 maj3_1 dfxtp_1 dfrtp_1 tapvpwrvgnd_1; do
  base=${c%_*}
  for ext in gds lef spice; do
    curl -sfL -o "$D/cells/sky130_fd_sc_hd__$c.$ext" "$C/cells/$base/sky130_fd_sc_hd__$c.$ext"
  done
done

# TinyQV, the RISC-V CPU, as hardened for Tiny Tapeout 06. Apache-2.0, (c) Michael Bell.
# Built from github.com/MichaelBell/tt06-tinyQV at 0d835e1b (see commit_id.json).
T=https://raw.githubusercontent.com/TinyTapeout/tinytapeout-06/a0a6d975825bfad0ffda6e3a2d4319b73990bdf0/projects/tt_um_MichaelBell_tinyQV
for f in tt_um_MichaelBell_tinyQV.gds tt_um_MichaelBell_tinyQV.lef tt_um_MichaelBell_tinyQV.v commit_id.json info.yaml LICENSE; do
  curl -sfL -o "$D/tt06_tinyqv/$f" "$T/$f"
done

# Tiniest GPU V2, as hardened for Tiny Tapeout SKY 25b. Apache-2.0, (c) Matt Pongsagon.
# Built from github.com/pongsagon/tt_um_pongsagon_tinygpu_v2 at 98b605f6 (see commit_id.json).
G=https://raw.githubusercontent.com/TinyTapeout/tinytapeout-sky-25b/64aeadbbed0de7135987da9d80db20e81c4020c0/projects/tt_um_pongsagon_tinygpu_v2
for f in tt_um_pongsagon_tinygpu_v2.oas tt_um_pongsagon_tinygpu_v2.lef tt_um_pongsagon_tinygpu_v2.v commit_id.json pdk.json info.yaml LICENSE; do
  curl -sfL -o "$D/ttsky25b_gpu/$f" "$G/$f"
done

cd "$D" && shasum -a 256 -c - <<'SUMS'
86df27369d45a674683a09821d3d21ef3e13c27c9cbdbbff606eb3f63e87536b  tt06_tinyqv/tt_um_MichaelBell_tinyQV.gds
94ac5370a2dd6cd1472d0f11b4a9e7f8d28219049d78886d2f9c85f52be9055a  tt06_tinyqv/tt_um_MichaelBell_tinyQV.v
f0baf09d7899b06ac3958a320dfdd45429d2ab2339977f4306da4aca299eb9af  ttsky25b_gpu/tt_um_pongsagon_tinygpu_v2.oas
087702e2b7b90c2a59c669003300bfb3be84f5d69300a8fc8dbc7a87e1aaf6a0  ttsky25b_gpu/tt_um_pongsagon_tinygpu_v2.v
SUMS
