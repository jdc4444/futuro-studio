# Fields and waves: the folded strip, the string, the tide, light, and light and dark at once

Companion note for the fourteen `/dao` studies in [`public/dao/fields-and-waves.js`](../public/dao/fields-and-waves.js), [`light-field.js`](../public/dao/light-field.js) and [`tide-machine.js`](../public/dao/tide-machine.js), and for the light and dark control in [`stage.js`](../public/dao/stage.js). Written December 10, 2026, in one turn, on branch `claude/dao-fields-and-waves` (cut from the chip ladder branch). Nothing is pushed.

## What was asked, in Jos's words

1. "not sure we have internally formalized fields waves energy vibes ? like the tension in the cats cradle, the vibration of the string, etc. very curious to reconstruct the first accurate tidal measuring device in order that it was built. electromagnetism. this is the layer of abstraction that seems related to jump in higher fidelty graphics and hilbert space etc. there is something im gesturing towards also which is superposition as infinitely nested oragami through the corners -- depends on your angle"
2. "all the basics like maxwells equations faraday etc would be great to visualize"
3. "oh man i forgot we need superpositional llight/dark mode"

His go-ahead, as relayed by the session that sent the brief: "Yes, with the rest".

His standing rules for figures: they "unfold" from a point to a line to completion "the way they would be carved by machine irl skipping no steps", and the plain end is the house form (`nested-spheres-carry`), "not cad representation". His complaint, to be respected: "a few different agents have done their pass on futuro.studio/dao and stuff keeps getting simplified compared to how it looked in antigravity". The direction he named: `plexus-vector-loom` "probably combined with" `zen-eight-standing-flow` "and their neighbors to get to a high finish custom futuro instruments mechanistic interpretability explorer".

## Marks

- **`[COUNTED]`** Exact, in whole numbers, from [`waves-core.js`](../public/dao/waves-core.js); no rule added to the counter.
- **`[SIMULATED]`** Run from a stated added rule. Exact where the note says so.
- **`[CALCULATED]`** Arithmetic on stated quantities (a field of two poles; the mirror).
- **`[REAL]`** From a source or from published data. Each source below says who opened it.
- **`[SCHEMATIC]`** A drawing choice.
- **`[FROM MEMORY]`**, **`[NOT DONE]`**

## What is checked

`node scripts/fields-and-waves/check.mjs` reruns all eighteen results of `waves.py` on the JavaScript that draws the figures: **18 of 18 true**, with the same numbers (the periods, 1953 for the sum of squares, the crease row 1 2 1 3 1 2 1 4 …, 32, 16, 8, 4). Two differences from `waves.py`, both stated: V9 writes the straight line between held points exactly and then checks that every free bead is the average of its neighbours, where `waves.py` relaxes toward it; V16 and V18 are checked against `kernel.js` as well as against the formula.

Five further lines, beyond `waves.py`:

| | Statement | Result |
| :--- | :--- | :--- |
| L1 | In the cube cell a magnetic mark changes by exactly half the electric marks added round its face, on every face, for 20 ticks | True |
| L2 | The magnetic marks added over the six faces of every cube stay exactly zero | True |
| L3 | After the current stops the sum of squares stays bounded | True |
| T1 | The sum of Thomson's ten waves is within 5.9 cm (root mean square) of NOAA's published prediction for San Francisco over 336 hours, on a tide of 2.12 m | True |
| T2 | The wire, run as geometry over ten pulleys, is within 3.4 cm of that sum and 6.2 cm of the published prediction; worst hour 15.2 cm | True |

L1 and L2 are exact only while the repeated halving still fits in the machine's numbers, about 24 ticks; the figure runs 31 ticks and shows the largest departure it finds (3 in 10¹⁶).

## Figure by figure

Every figure begins with a point, then a line, then is made in order. The treatment control (the chip ladder's, with its own five names here: full finish, surfaces, outlines, lines, dots and lines) works on all fourteen.

### A. The folded strip (`fold-strip-is-the-counter`, 31 turns)

A point; the strip drawn out; four folds, the right end over onto the left; four unfoldings; the creases numbered by the fold that made them; sixteen turns reading piece by piece; then every crease opened to a right angle.

- `[COUNTED]` Creases by fold: 1 2 1 3 1 2 1 4 1 2 1 3 1 2 1, the counter's carries (V16). The way each bends (V17) is drawn above or below the strip. Under the strip, row k of dots is which way up each piece faces after k folds, and each column, read top place down, is that piece's number (V18). The reading turns are in step with `kernel.js`.
- `[COUNTED]` Opened to a right angle at every crease the strip is the dragon curve. That it is the same strip follows from V17; the name and the curve are `[FROM MEMORY]`, and this is my reading of "depends on your angle" for the strip itself.
- `[SCHEMATIC]` Four folds are drawn where `waves.py` counts five; the paper's thickness; the small angle left at each crease when laid flat.

### B. The places as waves (`places-are-waves`, 64 turns; `fidelity-dial`, 65 turns)

- `[COUNTED]` Six square waves, each twice as slow as the last (V1). The scrubber steps through the 64 choices of places; the product wave is drawn with its hexagram, and the caption gives how many ticks it agrees with the wave before: always 32 of 64 (V2, V3). V5 (the doubling of the table) is checked and not drawn.
- `[COUNTED]` The dial: a picture of 64 numbers, eight by eight, rebuilt from its largest waves first. With all 64 it is exact (V4). The bar is the sum of squares gathered so far, the same read by ticks or by waves (V8).
- `[SCHEMATIC]` The picture is ours: the gallery's own shaded dot, as whole numbers 0 to 9. It is not a photograph. "Picture and film compression work on blocks of 64" stays `[FROM MEMORY]` as in the review.

### C. "depends on your angle" (`depends-on-your-angle`, 64 turns)

- `[CALCULATED]` Left: one place, the crease at the reading angle, a dot and where the mirror sends it. Right: the cube of three places, one dot on corner 000 read through a mirror in each place. At 22.5° it is the same amount on all eight corners (V6, V7); the sum of squares is 1 at every angle. Dragging turns the angle; a click reads through the mirrors twice, which gives one dot again.
- `[SCHEMATIC]` Three places where V7 counts six; the size of each dot stands for the amount, filled for plus and hollow for minus.

### D. The string (`string-shape-travels`, 60 turns; `string-octaves`, 32 turns; `cats-cradle-loop`, 6 turns)

- `[SIMULATED, exact]` One added rule: each bead is pulled toward the average of its two neighbours. At rest, straight between held points (V9); a shape goes one place per tick (V10), returns upside down, and the string is itself after 32 ticks (V11); two shapes pass through each other (V13). At full finish the stretched parts of the string are drawn heavier: that is the tension.
- `[SIMULATED, to nine places]` Four strings of 1, 2, 4, 8 half-waves come round after 32, 16, 8, 4 ticks (V12). With the sound on, each plays the harp voice an octave apart as it comes home. The hook is written; it was not listened to.
- `[SCHEMATIC]` The cat's cradle: one loop of fixed length on thumbs and little fingers, each index taking up the string across the other palm, then drawn taut. The loop's length is kept exactly and the hands stand as far apart as it allows; while slack the string is drawn hanging. The opening is from memory of the common one. No source was opened for it.

### E. The tide (`tide-gauge-palmer`, 41 turns; `tide-predicter-thomson`, 78 turns)

"measuring" is taken both ways.

**The gauge that measures.** `[REAL]` parts and words: Moray's proposal (a float in a tube turning an index, the inlet hole "less than half as bigg as the Bore"), then Palmer's registrer of 1831: well with wire gauze, hollow plate-iron float, chain twice round a cast-iron barrel with a counterweight, a light horizontal shaft, bevel wheels and an upright shaft, a rack carrying a steel point, paper from a brass roller round a cylinder one foot in diameter, a clock, and a cam wheel of six teeth for the hours. It then runs for fourteen days on San Francisco's published tide.
- `[SCHEMATIC]` The arrangement, every size, the reduction (Palmer says only "through diminished space"), and the order of making: Palmer describes the machine from the paper inward and does not say in what order it was built; the figure follows the water from the well to the paper.
- `[NOT DONE]` The stilling of waves by the gauze is not simulated. The port is not Palmer's Thames.
- The sources do not support two things in the brief: Palmer's marker is a steel point or pencil on a rack, not a pen on a drum; and his machine was built but not yet installed when described, and he does not call it the first.

**The machine that predicts.** `[REAL]` the order, from Thomson's paper of 1881: the wire in place of a chain (August 1872); the wooden model with eight pulleys; the two-component model of the winter of 1872-73; the ten-shaft machine sketched in June and shown in September 1873, its shafts "taken in order from the hanging weight" M, S, N, K1, O, K2, L, P, the lunar quarter-diurnal, and MS; the main driving shaft with endless screws, turned by a handle; the ink-bottle with a glass pen on "a long band of paper moved horizontally".
- `[SIMULATED]` The wire is run as geometry: its length round ten pulleys of finite size on cranks is worked out, and the weight hangs where the wire is exactly used up. This includes the machine's own error, which Thomson names (the wire not parallel; the pulley centres moving in circles).
- `[REAL]` data: NOAA's harmonic constants for station 9414290 and its hourly prediction for December 1 to 14, 2026 (Greenwich time, mean sea level), fetched December 10, 2026.
- **How close.** Ten waves against NOAA's thirty-seven: 5.9 cm root mean square. The wire against the published curve: 6.2 cm, worst hour 15.2 cm, on a tide of 2.12 m. Nine of the ten components, fitted out of a year of the published prediction, agree with the settings used here to 0.2 degrees of phase and about 0.001 m; the smaller elliptic (L2) is 7 degrees and 0.004 m off, because its eighteen-year correction is taken to be the same as M2's, which it is not.
- `[SCHEMATIC]` Every dimension (pulley 2.4 cm in radius, rows 22 cm apart, one centimetre of weight to ten of tide): the paper gives none for this machine, and the 3.4 cm of machine error is for these sizes. That the shafts were fitted in the order they stand is not stated.
- `[FROM MEMORY]` The polynomials for where the moon, sun, perigee and node stand, and the eighteen-year factors. They are checked only by the fit above.
- The sources do not support a single machine of 1872-73: two models came before the ten-shaft machine of 1873. He was Sir William Thomson throughout these papers.

### F. Light (`light-on-a-line`, 42; `light-in-a-cube-cell`, 35; `faraday-ring-1831`, 31; `faraday-filings-lines`, 18; `maxwell-vortices-1861`, 31)

- **On a line.** `[SIMULATED, exact]` Forty places in a ring; electric marks on the places, magnetic marks between; two pulses, one with its magnetic mark turned over, go opposite ways one place per tick and pass through each other (V14, V15).
- **In a cell.** `[SIMULATED]` Yee's cell: a corner, an edge with its electric mark, a face with its magnetic mark, the cube; then a current along one edge for four ticks in a box of six cells a side, wrapped round, the step in time half the step in space as in Yee's own example. Twenty-seven cells are drawn. L1, L2, L3 above. The law that a magnetic mark changes by the electric marks round its face is Faraday's; that an electric mark changes by the magnetic marks round its edge, less the current, is the one Maxwell completed; no magnetic charge is L2.
- **Faraday's ring.** `[REAL]` The bar, the welded ring (six inches across, the iron seven-eighths of an inch thick, drawn to scale), side A, side B, B's wire over a magnetic needle three feet off, the battery of ten pairs of plates; making, holding and breaking the contact, with his words for what the needle did. `[SIMULATED]` Two circuits sharing one flux and a damped needle, with constants of ours. `[CALCULATED]` Some ninety to a hundred turns to each helix of A, from his lengths and the thickness of the iron; fewer are drawn. The needle is drawn nearer than three feet.
- **The filings.** `[REAL]` His method in his words: magnet, paper, sieve, light taps. `[CALCULATED]` The field of two poles; each line follows it from one pole to the other, which is his definition of a line of force (a small needle carried along its own length). `[SCHEMATIC]` How far each filing turns at each tap. All filings are drawn the same length because, as he says, the forms "give no indication… of the relative strength".
- **Maxwell's vortices.** `[REAL]` His words for the vortices, the idle wheels, the current from A to B and what the rows do. `[SIMULATED]` The plane form of the same cell: a spinning mark in each square, a sliding mark on each side, a loss of ours so that induced currents die. The rows above AB turn one way and those below the other, the particles beyond move against the current while it starts and with it when it stops. Reading Yee's scheme as Maxwell's mechanism is ours. His plate draws hexagons; these rows are square. He calls the model provisional: "I do not bring it forward as a mode of connexion existing in nature".
- **The equations of 1865.** `[REAL]` Twenty equations in twenty quantities, (A) total currents, (B) magnetic force, (C) currents, (D) electromotive force, (E) electric elasticity, (F) electric resistance, (G) free electricity, (H) continuity. `[NOT DONE]` They are not drawn one by one. The cell figure carries (B) to (D) in the form of two rules and L2; (G) and (H), the electric marks out of a cube and the keeping of charge, are neither drawn nor checked.

### G. Light and dark, both at once

In `stage.js`, for every figure drawn on the shared stage. A button at the top right steps through three states.

- **Dark only**, as before. Nothing changes unless the button is pressed.
- **The crease.** Both readings at once on either side of one line through the middle of the page; the figure is drawn twice, clipped, and is unbroken across the line. A handle on the line turns it by drag (or the arrow keys). On a phone, entering this state asks for the tilt sensor and the line follows the tilt.
- **The dial.** One number from the dark reading to the light one. Every colour keeps its hue and slides to the opposite lightness, so at the half-way mark ink and paper are the same grey and the figure is gone.

On the counter, light and dark exchanged is empty and full exchanged; in n places the other reading of count c is 2ⁿ − 1 − c. The page's own lettering is set to invert against whatever is behind it.

Existing studies looked at with the crease on, none broken: `nested-spheres-carry`, `unbuilt-pyramid`, `plexus-vector-loom`, `zen-eight-standing-flow`, `chip-counter-carry`. New studies looked at with it: `fold-strip-is-the-counter` (also at phone width), `places-are-waves` (the dial). That is seven of 275. `[NOT DONE]` The other studies were not looked at; the films, the standalone plates, the gallery's thumbnails and the Book of Changes reader are not covered; the tilt was written and not tried on a phone.

## Sources

Two reader agents opened the sources on December 10, 2026; their reports, with the copies and how far each was read, are [`reader-tide.md`](dao-fields-and-waves/reader-tide.md) and [`reader-light.md`](dao-fields-and-waves/reader-light.md). This session did not read those pages itself. It spot-checked eight quoted phrases against the same public copies: six were found word for word (Faraday paragraph 27, the battery, the needle coming to rest; Palmer's cylinder, cam wheel and float; Thomson's hair-spring); two were not matched and are unconfirmed here ("there are ten shafts", "in about four hours"), most likely because of spacing in the scanned text.

| Source | Opened by | Used for |
| :--- | :--- | :--- |
| `waves.py` and the draft section 13.97 (research additions folder) | this session | A to D, F on a line; captions |
| Palmer, Phil. Trans. 121 (1831) pp. 209-213 | reader agent, in full | the gauge |
| Moray, Phil. Trans. 1 pp. 298-301 | reader agent, in full | the gauge's first turns |
| Thomson, Min. Proc. ICE 65 (1881) pp. 15-25 and discussion | reader agent | the predicter |
| Thomson and Tait (1879) section 62 and Appendix B′ | reader agent | the principle |
| NOAA CO-OPS, station 9414290, constants and predictions | this session, by its public interface | the predicter's settings and the comparison |
| Faraday, Experimental Researches, Series I paragraphs 27-30; Series XXVIII 3071; XXIX 3235-3237 | reader agent | the ring, the filings |
| Faraday's diary for 29 August 1831 | not opened; Bence Jones's printing of it was | the date, the needle, the first trial |
| Maxwell, Phil. Mag. 21 (1861) pp. 283, 291, 346, Plate V | reader agent (Wikisource transcription; plate viewed) | the vortices |
| Maxwell, Phil. Trans. 155 (1865) sections 53-75 | reader agent (Wikisource) | the list (A) to (H) |
| Yee, IEEE Trans. AP 14(3) 1966, pp. 302-306 | reader agent (an open scan) | the cell, the half step |
| Jayne on string figures; anything on the dragon curve | not opened | — |

The session that sent the brief said a reader of its own was at the tide sources and would send what it found; nothing had arrived when this was written.

## What the shared stage could not carry

This is the complaint, answered plainly. The shared stage is one flat canvas that sorts its marks by depth and paints dots, lines, rings and flat faces. On it these figures have:

- no lighting, no shadows, no material: a face is one flat tone, so the paper strip, the pulleys and the iron ring are diagrams of themselves;
- no true hiding of what is behind: marks are sorted by their middles, so the folded stack and the cube cell show through and sometimes misorder;
- a few thousand marks a frame at most, so the filings are 520 and not a sheet of them, and the cube cell shows 27 of its 216 cells;
- lines of one weight along their length and no curves but short straight pieces;
- thirty frames a second while playing and none while paused.

Nothing here was first made at a higher finish and then reduced: these fourteen were drawn for this stage from the start. `[NOT DONE]` No standalone plate at the finish of the Giza, Angkor or chip plates was made for any of them, and the instrument he names, the loom and the standing flow combined into an explorer, was not started. The tide predicter and the cube cell are the two that would gain most from a plate.

## Not done, in one list

- The radix rung (`radix.py`: clock, Long Count, old money).
- A plate for any figure; the explorer.
- The plain end as nested shells. On these figures the plain end is dots and lines in each figure's own shape (pieces of the strip, beads, marks on places, shafts going round their circles). The shell form of `nested-spheres-carry` itself is used only on the chip ladder.
- Maxwell's equations drawn one by one; (G) and (H) checked.
- The stilling well; Palmer's own port; any tide gauge record (the gauge runs on a prediction, not on measured water).
- Five folds on the strip; six places on the cube.
- Sound and tilt tried on a device.
- The crease on studies other than the seven listed.
- The research repository: not edited. Section 13.97's two open slots were left as they are.

## Rebuilding and checking

```sh
node scripts/fields-and-waves/check.mjs     # 18 of 18, then L1 to L3, T1, T2
npm run build                               # 275 study pages
```
