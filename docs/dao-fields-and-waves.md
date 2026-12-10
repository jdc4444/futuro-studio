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

A sixth line, L4, was added after the review session sent Schneider's limit: in the cube a wave four cells long obeys next + last = 1.5 × now exactly, so it runs 8.0% slow; six cells 3.5%, twenty 0.3%. True.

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

**The gauge that measures**, in the order the record gives.
- `[REAL]` About 725, a rule in words (Bede: the tide later each day by four fifths of an hour). Thirteenth century, a table ("flod at london brigge", each day of the moon 48 minutes later). These two are from the review's reader; this session did not open them, and nobody here opened the manuscript.
- `[REAL]` 1666, Moray's proposal: a float of wood in a tube by a sea wall turning an index, the inlet hole "less than half as bigg as the Bore". It shows the height and keeps no record.
- `[REAL]` 1831, Palmer's registrer, part by part **in the order of his own description**, which begins at the paper: lined paper from a brass roller round "a cylinder one foot in diameter" with "a roller pressing upon it by its own weight"; "a toothed wheel, which is to be acted upon by a clock"; "a Cam Wheel having six teeth" and the hammer for the hours; "a rack, which carries a pencil", its point "of steel", moved by a pinion; the float, "a hollow plate-iron vessel", on a chain twice round a barrel; the well, fed "through a fine wire gauze"; the shaft and "bevil wheels". These wordings were opened by this session in the scanned text.
- **Who was first is not settled, and the figure says so.** Palmer's paper (read 10 March 1831) describes "the first that has been made for me", not yet installed. The National Maritime Museum's record for its Sheerness gauge (object NAV0996) says James Mitchell realised "the first self-registering tide gauge" there in 1830, first used September 1831, and that Palmer "never built an instrument". Both were opened by this session; they do not agree.
- `[SCHEMATIC]` The arrangement, every size, and the reduction (Palmer says only "through diminished space"). The order is the order of his description; the order of making is not on record. His wind punch is not drawn.
- `[NOT DONE]` The stilling of waves by the gauze is not simulated. The gauge runs on San Francisco's published tide, not on measured water and not on Palmer's Thames. The analyser, the reverse machine of 1861 to 1878 that takes a tide curve apart, is not built.

**The machine that predicts.** `[REAL]` the order, from Thomson's paper of 1881. August 1872, the idea: "Mr. Tower suggested, 'Why not use Wheatstone's plan of the chain passing round a number of pulleys…?' This proved the very thing wanted. The plan was completed on the spot; with a fine steel hair-spring, or wire, instead of the chain". The wooden model with eight pulleys. The model of two motions, winter of 1872-73. Then the machine of ten shafts (shown 1873 by Roberts's account, in London in 1876; the review's reader gives it as Science Museum object 1876-1129, a record not opened here), **in Thomson's own order of parts**: a shaft for each wave with a crank carrying a pulley, "in order from the hanging weight" M, S, N, K1, O, K2, L, P, the lunar quarter-diurnal, MS; the shafts "geared together so that their periods are… proportional to the periods of the tidal constituents", each crank clamped at its starting angle; then the wire "alternately over and under the pulleys in order"; and "the hanging weight consists of an ink-bottle with a glass tubular pen" on "a long band of paper moved horizontally". The quoted wordings were opened by this session in the scanned text, except "about four hours" for a year's tides, which was not matched.
- `[SIMULATED]` The wire is run as geometry: its length round ten pulleys of finite size on cranks is worked out, and the weight hangs where the wire is exactly used up. This includes the machine's own error, which Thomson names (the wire not parallel; the pulley centres moving in circles).
- `[REAL]` data: NOAA's harmonic constants for station 9414290 and its hourly prediction for December 1 to 14, 2026 (Greenwich time, mean sea level), fetched December 10, 2026.
- **How close.** Ten waves against NOAA's thirty-seven: 5.9 cm root mean square. The wire against the published curve: 6.2 cm, worst hour 15.2 cm, on a tide of 2.12 m. Nine of the ten components, fitted out of a year of the published prediction, agree with the settings used here to 0.2 degrees of phase and about 0.001 m; the smaller elliptic (L2) is 7 degrees and 0.004 m off, because its eighteen-year correction is taken to be the same as M2's, which it is not.
- `[SCHEMATIC]` Every dimension (pulley 2.4 cm in radius, rows 22 cm apart, one centimetre of weight to ten of tide): the paper gives none for this machine, and the 3.4 cm of machine error is for these sizes. That the shafts were fitted in the order they stand is not stated.
- `[FROM MEMORY]` The polynomials for where the moon, sun, perigee and node stand, and the eighteen-year factors. They are checked only by the fit above.
- The sources do not support a single machine of 1872-73: two models came before the ten-shaft machine of 1873. He was Sir William Thomson throughout these papers.

### F. Light (`light-on-a-line`, 42; `light-in-a-cube-cell`, 35; `faraday-ring-1831`, 31; `faraday-filings-lines`, 18; `maxwell-vortices-1861`, 31)

- **On a line.** `[SIMULATED, exact]` Forty places in a ring; electric marks on the places, magnetic marks between; two pulses, one with its magnetic mark turned over, go opposite ways one place per tick and pass through each other (V14, V15).
- **In a cell, and its limit.** On the line the figure is exact. On the cube it is only nearly right, and the figure says so: no step in three dimensions loses nothing (Schneider, *Understanding the FDTD Method*, ch. 7, as read by the review's reader; not opened here). `[CALCULATED]` from the rule itself and checked (L4 below): with the step in time half the step in space, a plain wave along an edge runs 8.0% slow if it is four cells long, 3.5% at six, 0.3% at twenty. `[SIMULATED]` Yee's cell: a corner, an edge with its electric mark, a face with its magnetic mark, the cube; then a current along one edge for four ticks in a box of six cells a side, wrapped round, the step in time half the step in space as in Yee's own example. Twenty-seven cells are drawn. L1, L2, L3 above. The law that a magnetic mark changes by the electric marks round its face is Faraday's; that an electric mark changes by the magnetic marks round its edge, less the current, is the one Maxwell completed; no magnetic charge is L2.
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

The review session's own reader report arrived after the first commit of this note. It is in the review's working copy (`two-level-review.md`, section 13.97, "The sources" and the tide table), and it changed three things here, all now built: the gauge begins with Bede's rule and the London Bridge table and follows Palmer's own order, with the contested priority stated; the predicter follows Thomson's own order of parts; and the cube figure states how nearly right it is. From that report and not opened by this session:

| Source | For |
| :--- | :--- |
| Bede, *De temporum ratione* ch. 29; the St Albans table via Lubbock (1837) | the gauge's first two turns |
| Mersenne, *Harmonie universelle* (1636), Book 3 on strings, Prop. I; d'Alembert, Hist. Acad. Berlin for 1747, pp. 214-219, "y = Ψ(t + s) + Γ(t − s)"; Daniel Bernoulli, the 1753 volume, pp. 147-172 | the string: returns inverse to length; two shapes going opposite ways; a mixture of all the simple vibrations |
| Rademacher, Math. Annalen 87 (1922) p. 130; Walsh 1923; Sylvester 1867 | the places as square waves are Rademacher's functions; the 64 products are Walsh's; the doubling of the table is Sylvester's |
| Heighway and others (1966), Gardner (Scientific American, March 1967), Davis and Knuth (1970): none opened by anyone here | the folded strip and the dragon curve; the bend rule by m mod 4 is the one V17 found |
| Faraday, note to paragraph 114 ("the lines of magnetic forces… which would be depicted by iron filings"); Phil. Trans. 122 (1832) | the filings; the ring's place of publication |
| Heaviside, The Electrician, 21 February 1885 | the two turning equations as a pair |
| Schneider, *Understanding the FDTD Method*, ch. 7 | the limit stated on the cube figure |

Opened by this session after that report: Palmer's and Thomson's wordings in the scanned texts (above), and the National Maritime Museum's record for NAV0996. Earlier in this note two spot-checked phrases were unconfirmed; "there are ten shafts" has since been found word for word, "about four hours" has not.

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
- The stilling well; Palmer's own port; any tide gauge record (the gauge runs on a prediction, not on measured water); the tidal analyser; Mitchell's Sheerness gauge as a figure of its own; the later predicters (India 1879, the third of 1881, Ferrel's of 1882).
- Five folds on the strip; six places on the cube.
- Sound and tilt tried on a device.
- The crease on studies other than the seven listed.
- The research repository: not edited. Section 13.97's two open slots were left as they are.

## Rebuilding and checking

```sh
node scripts/fields-and-waves/check.mjs     # 18 of 18, then L1 to L3, T1, T2
npm run build                               # 275 study pages
```

## Added December 10, later: "no fades or cuts ever! one step at a time always"

Jos, looking at `chip-counter-carry`: "no fades or cuts ever! one step at a time always". The chip ladder was reworked to it in full (see that note). On these fourteen figures, what was done and what was not:

Done:
- Every figure stops on its last turn instead of wrapping.
- The folded strip: it keeps one place through every act; the creases open from flat; the rows of facings swell in and stay to the end; under the treatment control the strip narrows to its centre line and the dots swell, with no blending.
- The square waves sink to their lines; the picture's squares shrink to dots; the string is one weight of ink, its tension drawn as thickness; the filings no longer dim when the lines are drawn over them.

`[NOT DONE]`, and so still against the rule:
- On the tide, light, angle and cat's cradle figures the treatment control still switches what is drawn at thresholds (a jump), and several parts arrive whole on their turn rather than being drawn: the gauge's wheels and rollers, the predicter's pulleys, the battery, the needle, the cube's faces.
- The dial of light and dark is by its nature a slide of tone; the crease is not.
- Lettering changes all at once.

### Second pass on the rule, the same day

Fixed since the list above:

- **The tide figures were redrawn.** Every part is drawn in during its own turn: rings round, lines out, dots swelling, a sheet edge after edge. On the gauge the rule and the table stay at the top from their turns on; Moray's proposal is taken down again, last part first, in a turn of its own (the gauge is now 42 turns). On the predicter the two models are told and not drawn, so nothing is swapped: the one crank keeps running, the wire is drawn back off, the shafts are added with each pulley drawn round, the gearing is drawn along and the cranks swing to their starting angles, and the wire is threaded through with the ink-bottle at its free end. The point the wire is made fast to is there from the first turn and travels as the shafts are added. The cost, stated plainly: the treatment control now does nothing on these two figures. They are drawn one way, in lines, rings and dots. `[NOT DONE]` Giving them a full finish that thins down to this would be the next step.
- **A turn at rest shows the figure before that turn's step**, on all fourteen, so that playing a turn draws its step from nothing rather than redrawing something already there. The cat's cradle has a seventh, resting turn.
- **Stepping by hand** plays the turn through and does not wrap; **captions are written on** (see the chip ladder note).

Still against the rule: on the light figures (the cube's lattice, the ring's battery and needle in part, the vortices' idle wheels) and the angle and cat's cradle, some parts still arrive whole and the treatment control still switches at thresholds; a string in the cat's cradle jumps to a finger rather than being carried there; a step back by hand; labels on the stage.

### Third pass on the rule, the same day

Jos: "Yes, finish them". Done:

- **The light figures were rewritten** so that nothing switches at a threshold and every part is drawn in. The treatment now acts by four continuous amounts: marks draw in to points, a centre line parts into two edges, a surface opens between them, the last marks swell. A current is drawn as a heavier line, never a brighter one.
  - On a line: the ring of places is drawn round one place after another, and the pulses are set on it in a turn of their own (43 turns).
  - In a cell: the first edge and its mark; three more edges round a face and the face's mark, one after another; the rest of the cube while those marks are taken off; then the cells round it.
  - Faraday's ring: the bar is drawn out from its middle and then bent round into the ring, the same length of iron throughout; the coils come turn after turn; the wire, the needle, the battery plates and their wires one after another; the contact swings shut and open.
  - The filings: the needle draws its line from the first filing; the magnet and the paper are drawn round; the filings are sieved on one after another; each dot becomes its little line; the lines of force are joined one line after another.
  - The vortices: each is drawn round, row by row, with its idle wheels swelling in.
- **The string**: drawn out bead after bead; a bead held aside and let back; a shape set on it; it travels and comes home; a second shape set; they pass (62 turns). Nothing jumps between these any more. The octaves are drawn out and their shapes swell before they run (35 turns).
- **The cat's cradle**: the loop is sixty points, and from one stage to the next every point travels, so the string is carried to the finger. Fingers and their names swell in as the string reaches them.
- **The tide figures** have a finish again: pulley discs and water as surfaces that thin away below "surfaces", and pulleys that draw in below "lines", leaving each shaft a dot on its crank.
- **A step back by hand** plays the turn backwards; **labels** swell in and out.

Still against the rule, plainly:

- The angle figure, the six square waves and the fidelity dial begin whole: they do not unfold from a point.
- The light and dark dial is by its nature a slide of tone.
- On the string, the first shape is held still while the second is set, and the held bead is let back down by hand rather than released: both are marked on the figure.
- The predicter's two early models are told in the caption, not drawn.
- Choosing another figure in the gallery replaces the figure.

### Fourth pass on the rule, the same day

Jos: "fix the ones that still break the rule. make sure you keep track of all drafts". Every version replaced here is kept as a draft in the gallery; the ledger is `docs/dao-drafts.md`.

- **Six places are sixty-four waves** (68 turns): a point, one tick; a line, the first place drawn out tick after tick; the other five; the row of their product and the six lines of the hexagram. Then each turn one more wave: the ticks that differ are turned over one after another, each travelling from one level to the other. A chosen place is drawn heavier and its hexagram line closes; nothing dims.
- **The fidelity dial** (70 turns): one number; a row of sixty-four; the row wrapped into eight rows of eight; how much of each wave, worked out one after another; the picture taken off; then built back one wave a turn, every number growing or shrinking to its new size. A wave taken into the sum fills its ring; nothing dims.
- **It depends on your angle** (70 turns): a point, a line, a square, a cube, each edge drawn; one place laid in the plane, its circle drawn round; then the angle turns. A click reads twice: the amounts travel from one reading to the other over a moment [that passage is a drawing].
- **The string** (94 turns): a bead is held aside and let go, and for thirty-two ticks the string runs by its own rule [SIMULATED; checked in the node check as D1: at tick 16 the same shape upside down and end for end, at tick 32 exactly as let go]. It is caught at tick 32, when it is for an instant at rest, and let down by hand. The shape that travels is set while it goes, and the second shape is set while the first goes on: no shape is held still.
- **The predicter** (83 turns): the wooden model of August 1872 is drawn and turned (the cord drawn back, seven more cranks, the cord threaded under and over the eight), then the model of two motions (the cord back, six pulleys taken off last first, the wire over two, turned), then the machine of ten shafts as before. Which waves the wooden model's pulleys stood for, and every size, are not given: they are drawn as the first eight of this port. Of the two-motion model only two cranks and one wire are drawn.
- **Light and dark**: there is no longer a slide of tone. There is one crease, with the dark reading on one side and the light on the other. The button brings it on from the edge to the middle and takes it off again; the handle turns it; the slider moves it across the page, from all dark through both to all light.
- **Leaving a figure** folds it back to its point before the next is taken up.

Checks after this pass: `node scripts/fields-and-waves/check.mjs` every line True (V1-V18, L1-L4, D1, T1, T2); `node scripts/chip-ladder/check.mjs` 23 ok; `npm run build` passes, 352 pages (275 figures and 77 kept drafts).

Still against the rule, plainly:

- The figures made before this work (254 of them) do not unfold from a point, so leaving one of them still replaces it.
- From one figure's first point to the next figure's, the point itself jumps.
- The crease handle, the slider and the gallery's panels show and hide at once. They are controls, not figures.
- The kept drafts break it by their nature: they are the figures as they were.

Not checked after this pass: the sound on the octaves, tilt on a phone, the GPU figure, and the full run of each figure to its last turn (each was watched for its first ten to twenty turns).
