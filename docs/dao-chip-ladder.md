# The chip ladder: light and rock up to a counter, a CPU, and a GPU, from real open layout

Companion note for the seven `/dao` studies in [`public/dao/chip-ladder.js`](../public/dao/chip-ladder.js) and the plate [`public/dao/drafts/chip_ladder_sky130.html`](../public/dao/drafts/chip_ladder_sky130.html). Written December 10, 2026, in one turn. In the manner of `research/unbuilt-pyramid-and-giza-mechanics.md` in the research repository: every source with its licence and where its file came from, every claim on the plates with a mark for how it was obtained, and a list of what was not done.

## What was asked, in Jos's words

December 10, 2026: "euv nm etc", and then "what open source resource would most help us visualize the layers of abstraction from light and rock all the way up to a functioning cpu? and gpu? 1:1".

The request for this build: "can you create a session and have it implement full build to futuro.studio/dao quality? ideally we should be able to easily transform it from the full giza level treatment in repo from antigravity to the plainest dots and lines in 4d".

And while it was being built: "hi to clarify these should ideally "unfold" from a point to a line to completion etc the way they would be carved by machine irl skipping no steps" and "this framework for "plainest dot to line" translation not cad representation, our in-house representation https://futuro.studio/dao/nested-spheres-carry/".

Two things follow from the clarification, and both are built in:

1. **The scrubber is the carving.** On every rung each mask layer, in the order the factory uses them, takes four turns: the light comes to a point, the point runs out to a line, the line sweeps the pattern, the pattern is cut to its height. No layer is skipped. Where a rung also runs (a gate, the counter), the run follows the carving.
2. **The plain end of the treatment control is the gallery's own form**, the one in `nested-spheres-carry`: places as axis points on nested shells, three places to a shell on x, y and z, the cube corners of a shell filling with the count, a whole turn of one shell counting as one on the next. It is not a schematic of cells and wires.

## Marks

Every statement on the plates carries one of these.

- **`[REAL LAYOUT]`** Drawn shapes read from GDS or OASIS files published by their authors. Polygons are merged per layer and cut into axis-parallel boxes that cover exactly the same area; nothing is redrawn.
- **`[OPEN FLOW]`** Produced by running LibreLane (Yosys, OpenROAD, Magic, KLayout, Netgen) on this machine, with that flow's own checks reported.
- **`[SIMULATED]`** A switch-level run, in the browser, on the transistors found in that layout (where polysilicon crosses diffusion). Checked by `scripts/chip-ladder/check.mjs`.
- **`[BY SCRIPT]`** Placed and wired by a script of our own (`counter/by-script/place_route.py`). Kept as a second wiring; not what the gallery shows.
- **`[CALCULATED]`** Arithmetic on real geometry (the aerial images on the light rung).
- **`[SCHEMATIC]`** A drawing choice: the four moves per mask, the scan line, the shells' assignment of flip-flops to places.
- **`[FROM MEMORY]`** Not checked against a source this turn.
- **`[NOT DONE]`**

## Sources, with licence, where the file came from, and how far each was read

| Source | Licence | Where from, pinned | How far read |
| :--- | :--- | :--- | :--- |
| SKY130 standard cells, `sky130_fd_sc_hd` | Apache-2.0, © 2020 The SkyWater PDK Authors | `google/skywater-pdk-libs-sky130_fd_sc_hd` at `ac7fb61f`, `cells/<name>/sky130_fd_sc_hd__<name>_1.{gds,lef,spice}` for inv, nand2, xor2, ha, fa, maj3, dfxtp, dfrtp, tapvpwrvgnd | Opened: every GDS parsed; the SPICE transistor counts and the LEF pins of `ha_1` and `dfrtp_1` read |
| TinyQV, RISC-V SoC, as hardened for Tiny Tapeout 06 | Apache-2.0, Michael Bell | `TinyTapeout/tinytapeout-06` at `a0a6d975`, `projects/tt_um_MichaelBell_tinyQV/` `.gds` (sha256 `86df2736…7536b`), `.v`, `.lef`, `commit_id.json`. Built from `MichaelBell/tt06-tinyQV` at `0d835e1b` with OpenLane `f691c8c0`, open_pdks `e0f692f4` (from `commit_id.json`) | Opened: layout and gate-level netlist parsed whole. README of `MichaelBell/tinyQV` read to its "Risc-V details" heading |
| Tiniest GPU V2, as hardened for Tiny Tapeout SKY 25b | Apache-2.0, Matt Pongsagon | `TinyTapeout/tinytapeout-sky-25b` at `64aeadbb`, `projects/tt_um_pongsagon_tinygpu_v2/` `.oas` (sha256 `f0baf09d…eb9af`), `.v`, `.lef`, `commit_id.json`, `pdk.json`. Built from `pongsagon/tt_um_pongsagon_tinygpu_v2` at `98b605f6` with LibreLane 2.4.2, open_pdks `0fe599b2` | Opened: layout and netlist parsed whole. The project README read to its converter section |
| LibreLane 3.0.17 | Apache-2.0 | `pip install librelane`; container `ghcr.io/librelane/librelane:3.0.17`; PDK fetched by its `ciel`, sky130A, open_pdks `8afc8346` | Run. Logs read for errors and sign-off lines |
| KLayout 0.30.14, Python module | GPL (a tool here; nothing of it is shipped) | `pip install klayout` | Used: reading GDS/OASIS, polygon operations, netlist extraction |
| `mbalestrini/GDS2glTF` | Apache-2.0 | `gds2gltf.py` at `43b444e6` | Opened: the `layerstack` table only. The converter itself was not used (see below) |
| `TinyTapeout/tinytapeout_gds_viewer` | Apache-2.0 | at `13c0c907` | Repository metadata only. Not opened, not used |
| Visual 6502 | — | — | From memory, as the precedent named in the brief |

Nothing fetched was committed as it came. What is shipped are converted forms, with [`public/dao/chip-ladder/NOTICE`](../public/dao/chip-ladder/NOTICE) and the Apache-2.0 text beside them. `scripts/chip-ladder/fetch.sh` fetches the same files at the same commits and checks the four large hashes.

**Why not GDS2glTF.** The brief named it as the known route. A box list was smaller and kept two things a mesh loses: which net each box belongs to, and the instance names that join the layout to its netlist. The GPU's 3,903,234 boxes are 2.5 MB compressed.

## The join that was missing, and how it is made

The review recorded that nothing was found that shows a running program lighting up the shapes of one of these open chips. Here it is made for the project's own counter, in four steps that share no code with the kit's netlists.

1. **The netlist is the rule, by hand.** [`dao_counter4.v`](../scripts/chip-ladder/counter/dao_counter4.v): four places, each one `ha_1` (SUM = A xor B is the flip, COUT = A and B is the carry) and one `dfrtp_1`. `one` is the One that comes in on each tick; `carry` is the One that goes out. Nothing is left for synthesis to choose.
2. **The flow places and wires it.** `[OPEN FLOW]` LibreLane 3.0.17, die 32 × 22 µm, 50 instances (the 8 above, 3 taps, 39 fill and decap), 151 µm of wire, 65 vias. Its own reports: Magic DRC 0, KLayout DRC 0, LVS 0, antenna 0, the two streamed layouts XOR-equal, setup slack 9.9 ns at a 20 ns clock. The flow kept all eight cells as written and added no buffers. Files: [`counter/librelane/`](../scripts/chip-ladder/counter/librelane/).
3. **The transistors are found in the finished layout.** [`sky130.py`](../scripts/chip-ladder/sky130.py) reads only drawn shapes: a transistor is polysilicon over diffusion (p-type inside the n-well), a net is whatever the drawn conductors and cuts join. It finds 230 devices: 168 transistors (4 × 14 + 4 × 28) and 62 decap capacitors. The 32 pin connections it finds are the 32 in the netlist, 15 nets, none shorted, none open.
4. **The transistors are run.** [`chip-sim.js`](../public/dao/chip-sim.js) is a switch-level simulator of the kind Visual 6502 uses: an island of nets joined through closed switches takes the value of the rail it reaches, or keeps its charge. It knows nothing of adders or flip-flops. Each tick of the gallery's clock (`kernel.js`) is one clock cycle of the layout, and the waves of settling are what the plate replays.

Checked by running `node scripts/chip-ladder/check.mjs` (23 lines, all pass on December 10):

| | Statement | Status |
| :--- | :--- | :--- |
| C1 | Each of `inv_1`, `nand2_1`, `xor2_1`, `ha_1`, `maj3_1`, `fa_1` gives its truth table from its own extracted transistors (2, 4, 10, 14, 14, 28: the counts in the kit's SPICE) | Checked by running |
| C2 | `dfxtp_1` (24) and `dfrtp_1` (28) keep one bit and take D on the rising edge | Checked by running |
| C3 | The counter's layout, for 40 ticks, equals the low four places of `kernel.js` tick for tick | Checked by running |
| C4 | The carry out is high exactly on turns 15 and 31 | Checked by running |
| C5 | With no One coming in, the count holds | Checked by running |
| C6 | Two of them, carry into One, are an eight-place counter for 300 ticks | Checked by running |
| C7 | All of C3–C6 hold again on a second wiring of the same netlist by a different router (ours: 99 µm, 34 vias, 12 width, spacing and enclosure rules checked, no flow) | Checked by running |

C7 is the rerun by someone who shares no code: two layouts, two routers, one extractor, the same count. The extractor and the simulator are shared by both, so an error in them would not be caught by C7; C1's match to the kit's SPICE counts and the flow's own LVS are the outside checks on the extractor.

A caution on the simulator. In some waves an island touches both rails for an instant (a new value overpowering an old one in a latch). It is counted (63 such moments in 40 ticks of the flow's layout, 0 in ours; the difference is evaluation order), resolved to ground for that wave, and settles. The states read are after settling. It is a logic-level model: no voltages, no timing.

## Rung by rung

| Rung | Study | Subject | One to one from real data | Simulated or calculated | Schematic |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Light and mask | `chip-light-and-mask` | Polysilicon and diffusion of `nand2_1` | The mask shapes; the 150 nm gate length | Three aerial images of one cut: scalar, coherent, one-dimensional, cut-off at NA/λ | The mask being written line by line; NA 0.60, 0.75, 0.33 are assumed |
| The layers on the rock | `chip-layers-on-rock` | `inv_1`, 38 boxes, 9 masks, 36 turns | Every box; the order of the masks | — | The four moves per mask; the scan line |
| One transistor | `chip-one-transistor` | The n-transistor of `inv_1` | Every box in the window | The channel opening and closing | As above |
| One gate | `chip-one-gate` | `ha_1`; by click `fa_1`, `maj3_1`, `xor2_1`, `nand2_1`, `dfxtp_1` | Every box | Every row of each truth table, on its own transistors | As above |
| Four places | `chip-counter-carry` | `dao_counter4`, 3,082 boxes, 16 masks, 64 turns, then 16 ticks | Every box; placement and wiring by the open flow | The count and each wave of the carry | As above |
| A CPU | `chip-cpu-tinyqv` | TinyQV on TT06: 10,160 cells, 64,244 transistors, 866,815 boxes, 1,036 flip-flops | In the plate, every box. On the stage: every flip-flop and adding cell as a point, the cells round one flip-flop as outlines, a window of 14 whole cells in every box | — | As above. No program is run |
| A GPU | `chip-gpu-tinygpu` | Tiniest GPU V2 on TTSKY25b: 48,026 cells, 265,902 transistors, 3,903,234 boxes, 3,392 flip-flops | The same, with a window of 10 whole cells | — | As above. No frame is rendered |

Transistor counts are ours, counted where polysilicon crosses diffusion in each cell type and multiplied by the placements; fill and decap cells are left out (3,284 and 20,274 capacitor devices). The GPU's README says "around 240k transistor"; our count of the 25b layout is 265,902. The two were not reconciled.

**The zoom.** On the stage the CPU and GPU rungs go by click from the whole die to the block round one flip-flop, to a window of whole cells, to the one flip-flop. In the plate the descent is continuous: wheel, pinch, double-click, or the Die / Block / One cell buttons. A single scrubbed descent from the die down to the wavelength was not built; the scrubber is the carving.

## The treatment control

One control, the same on every rung and in the plate, kept between them.

| | Name | What is drawn |
| :--- | :--- | :--- |
| 4 | Full stack | Every box at its height |
| 3 | Masks | Every box, flat, in factory order |
| 2 | Lines | Every conductor as its centre line, every cut as a point |
| 1 | Routes | The routed wires as lines; the cells drawn in to points |
| 0 | Dots and lines | The gallery's own form: places on nested shells |

Between 1 and 0 the counter's four places travel from where their flip-flops sit on the rock to their axes on the shells, and the five carry nets (`one`, three between places, `carry`) stay drawn between them the whole way, lit by the same simulation. Moving the control changes what is drawn and nothing else: the dots are the flip-flops' outputs and the lines are those nets.

What the plain end is for each rung:

- **A transistor**: two points and the line between them, there when the gate says so.
- **A gate**: the cube of its inputs, a corner filled where the output is one, as found by running the cell. For the flip of three inputs (the full adder's SUM) the filled corners are 001, 010, 100, 111: one of the cube's two tetrahedra. A ring marks the corners where the carry is one.
- **The counter**: places 0, 1, 2 on the x, y, z axes of the inner shell, place 3 on the x axis of the next. The inner cube's corners fill with the count; at eight the inner shell empties and the outer one takes its first corner.
- **A chip**: its flip-flops as places, three to a shell: 346 shells for TinyQV, 1,131 for the GPU, drawn evenly spaced though each stands for twice the one inside it. Which flip-flop is which place is not given by the layout; the order is the layout's own listing order `[SCHEMATIC]`. The places are drawn hollow: no state is simulated.
- **While carving**, the plain end shows the step count itself on the shells.

"4D" is taken as the gallery takes it for `nested-spheres-carry`: three axes and the scale that a whole turn carries into. The four-place counter as the tesseract was considered before the clarification and not built.

## The carving, and what is known about it

The order of masks is the order of the kit's layers, bottom up: n-well, diffusion, tap, polysilicon, n+ implant, p+ implant, contact, local interconnect, metal contact, metal 1, via 1, metal 2, via 2, metal 3, via 3, metal 4. `[FROM MEMORY]` for the verb beside each (implant, etch, deposit titanium nitride, tungsten plugs, aluminium) and for the relative order of tap and the two implants: these are general practice for this kind of process and the kit's process description was not opened this turn.

The four moves per mask (point, line, pattern, volume) are `[SCHEMATIC]`. They stand for exposure by a scanned slit and for the etch or implant that follows; resist coating, development, cleaning and polishing are not drawn. "Skipping no steps" is met at the level of masks, and of every box within a mask, not at the level of every process step in a real factory.

Heights are the table in GDS2glTF (opened). The n-well and the implants have no height there and are given slabs of our own.

## Light

`[REAL LAYOUT]` The mask is the polysilicon of `nand2_1`; the gate is 150 nm long. `[CALCULATED]` The three curves keep only the mask's spatial frequencies below NA/λ along one cut. `[FROM MEMORY]` 248 nm and 193 nm are the two deep-ultraviolet wavelengths; which one SkyWater uses for which layer was not looked up, and the NA values are assumed.

Stated on the plate: SKY130 is a 130 nm process printed with deep-ultraviolet light, and no open kit exists for an EUV factory. The 13.5 nm curve is arithmetic, not a process. The open EUV simulator named in the review (`openuv`) was not used. `[NOT DONE]`

## What was not done

- No program runs on the CPU and no frame is rendered on the GPU. The switch-level simulator would have to be driven by the chips' pins with a memory model beside it; the layouts, their transistors and their netlists are all in hand for whoever takes that turn.
- Which shuttle's silicon the GPU's "Tested on TinyTapeout ASIC" refers to was not established; the layout used is the SKY 25b submission. That TinyQV on TT06 was tested in silicon is `[FROM MEMORY]`.
- The stage rungs for the two chips do not draw every box; the plate does.
- The plate was run on one desktop (about 28 frames a second on the GPU's 3.9 million boxes, measured in the app's browser pane). It was looked at once at phone width; it was not run on a phone.
- No sign-off DRC was run on our own second wiring (twelve rules only). The flow's wiring has the flow's sign-off.
- The LibreLane container image (7.5 GB) is left in Docker on the machine it ran on. The PDK it fetched was in a scratch folder and is not kept.
- A new line for the research repository's review was not written; that repository was not edited.

## Rebuilding

```sh
sh scripts/chip-ladder/fetch.sh <download dir>
sh scripts/chip-ladder/build.sh <python with klayout> <download dir> <work dir>
node scripts/chip-ladder/check.mjs
```

The counter is rehardened with `librelane --dockerized config.json` in a folder holding `counter/librelane/config.json` and `counter/dao_counter4.v`; the layout used is the flow's `final/gds/dao_counter4.gds`.

## Where the trail stops, and the next place to look

This is my reading. The counter is the whole ladder in small: the same rule is the Verilog, the cells, the wires, the transistors, the waves, and the four dots on two shells, and each of those was checked against the next. The next rung of the same join is TinyQV: 64,244 transistors is within reach of the same simulator, and its first instruction fetch would be the first time a program is seen moving through an open chip's own shapes.

## Added December 10, later: "no fades or cuts ever! one step at a time always"

Jos, looking at `chip-counter-carry`: "no fades or cuts ever! one step at a time always". The seven gallery figures were reworked to that rule; where this section and the text above disagree, this section is how they are now.

- **One point of light.** There is one dot, the light, from the first turn to the last. For each mask it travels to the mask's first box (point), outlines every box in turn, edge after edge (lines), fills every box in turn (surface), and the layer is cut to its height (volume). Four turns a mask as before; the scan line, the brightening while a mask was worked, and the fill by rising opacity are gone. Boxes come in the order the layout lists them, left to right. That a mask writer exposes one rectangle at a time is `[FROM MEMORY]`.
- **No jump into the run.** After the carving one turn brings the supply on: the waves by which the cell or the counter settles are replayed one after another, so no net changes tone without a step of its own. The counter is now 81 turns (64, 1, 16); the transistor 41; the gate 45.
- **No loop.** Each figure stops on its last turn rather than wrapping to its first.
- **The treatment never blends.** From 4 to 3 the stack sinks flat. From 3 to 2 every box thins to its centre line, and what is not a wire draws in to a point and is gone. From 2 to 1 the cells' own lines draw in to points and the places swell out of their flip-flops. From 1 to 0 the routed lines draw in, the places travel to their axes, and the shells are drawn round. The names are now: 4 Full stack, 3 Masks, 2 Lines, 1 Routes, 0 Dots and lines. There is no longer a level of cell outlines.
- **One way down on the CPU and GPU.** The click through four depths is gone. The stage's own zoom (pinch, or control and scroll) carries the view from the whole die to one flip-flop without a swap: the cells round the flip-flop draw their outlines in as they come into reach, and the boxes of the window grow out of points and lines the same way.

What still breaks the rule, plainly:

- `[NOT DONE]` The WebGL2 plate (`chip_ladder_sky130.html`) was not reworked: its treatment still blends, its masks still sweep in by a scan line, and its fly-to buttons jump the camera along a path.
- Lettering (captions, the few labels) changes all at once.
- A net changing value changes tone at once. That is one step, a place flipping, and is kept.
- On the CPU and GPU the places appear across the die in order as the polysilicon is outlined, a column at a time rather than one at a time; only the cells near the chosen flip-flop are known to the stage, so outlines exist only there.
- Stepping by hand past the last turn wraps to the first.

### Second pass on the rule, the same day

Jos: "Yes, the plate" and, of the list of what still broke the rule, "how do we fix?". What was fixed, and how:

- **The plate.** Reworked to the same model as the gallery. Each box carries its turn in the order of carving; the shader draws a box as an outline once the light has outlined it and as a surface once the light has filled it. One point of light. The treatment sinks the stack flat, thins boxes to their centre lines and draws lines in to points; nothing is blended (blending is switched off altogether). The run stops at the end. Links are put on one after another and taken off the same way; a layer switched off is un-filled and un-outlined box by box. Moving the view is travel, not a jump. On the CPU and GPU the order is across the die from the left, each column from the bottom; a mask of a million boxes still takes one turn, so its boxes come far faster than the eye can count, but in order.
- **A net changing value.** A change now lands on one box of the net after another during its wave, in the order the layout lists the boxes (not outward from the driver, which the stage does not know).
- **Stepping by hand.** A step forward plays that turn through; neither end wraps round. A step back still goes straight to the turn before.
- **Lettering.** The caption is written on: what differs from the line already there is taken off from its end a few letters at a time, then the new letters are put on.

Still against the rule: a step back by hand; the few labels drawn on the stage itself; choosing another chip on the plate, which replaces the figure.

### Third pass on the rule, the same day

Jos: "Yes, finish them".

- **A step back by hand** is now the turn played backwards.
- **Labels on the stage** swell in with the thing they name and draw in again with it (the stage's `label` takes a third value, 0 to 1). Used by the chip ladder's cube and counter labels.
- **Choosing another chip on the plate** un-carves the one shown, box by box, back to its first point (links come off first), then carves the next. In the first turn the die's edge is drawn round; before it there is only the point.

Still against the rule on the chip ladder: the plate's text panel changes at once when the chip changes; on the CPU and GPU stage figures the places come a column at a time; a change lands on a net's boxes in listing order rather than outward from the driver.

### Fourth pass on the rule, the same day

Jos: "fix the ones that still break the rule. make sure you keep track of all drafts".

- **Drafts.** Every earlier version of each chip-ladder figure, and of the plate, is now kept as a draft in the gallery and listed in `docs/dao-drafts.md`. The script that keeps them is `scripts/dao-drafts/snapshot.mjs`.
- **The plate's text** is written on: what is there is taken off from its end a few letters at a time, then the new put on.
- **The CPU and GPU figures**: the places come one after another across the die, each swelling as its gates are outlined, its filling swelling as it is wired.
- **A change on a net** now lands outward from what drives the net: the transistors whose channel ends on it, or the pin for a net that comes in from outside. A box's turn goes by its straight distance from the nearest driver, not by the length of wire between [CALCULATED from the layout; the straight distance is an approximation]. The two power nets have no one driver and keep the layout's order.
- **Leaving a figure**: a figure that unfolds from a point is folded back to its point, at speed, every turn played through, before another figure is taken up; the next one is unfolded to where it is shown.

Still against the rule on the chip ladder: the plate's row of layer buttons is rebuilt at once when the chip changes, and its "Reading the layout" line shows and hides; from one figure's first point to the next figure's the point itself jumps.
