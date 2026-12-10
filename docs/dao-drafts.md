# /dao drafts: what is kept, and where

Jos, 10 December 2026: "fix the ones that still break the rule. make sure you keep track of all drafts". Earlier he had said of the gallery that "a few different agents have done their pass on futuro.studio/dao and stuff keeps getting simplified compared to how it looked". This note is the ledger. My reading of "keep track of all drafts" is: no rework may lose how a figure looked before it; that reading is mine, not his words.

## What /dao opens on

Jos, 10 December 2026, in order: "can you make sure the "main draft" of the initial dao animation is the entrypoint for site? its family of variations can be tucked behind it as drafts"; "it had dividing lines from triangle to circle"; "and it did the afterimage before the shrink i think"; "i posted it on x.com"; "i like the third row in your screenshot but it was one before any of those"; "the answer is always "each step in order""; "i like 5 and 18 as the faces for their threads".

- The first Dao animation is "Geometry of Nothing". Its cuts are two threads, listed step by step in the order made in `THREADS` in `public/dao/taxonomy.js`:
  - **First films**, eleven cuts, and after them the gallery's eleven first redrawings of those cuts. Its face is cut 5, **Inversion** (`film-early-inversion`).
  - **The loop**, twenty cuts: seventeen loop films and the three cell studies made for them. Its face is cut 18, **Faceted Loop · Solid** (`film-root-3d-faceted-study`).
- A thread's face is the cut that stands for it in the gallery. Every other step is a draft behind its face, in the order made. Every cut keeps its own address.
- `/dao/` with no figure named opens on the face of the first thread, Inversion. Faceted Loop · Solid is the next figure. That the entry is the first thread's face, and not the second's, is my reading of "each step in order"; it is one line, `ENTRY` in `taxonomy.js`.
- The numbers 5 and 18 are from the two numbered pictures of the twenty cuts made before the three later cuts (Assembled Loop planar and solid, Cellular Grain); the numbering is the order made.
- I did not find the post on X: the handle is in neither repository and the app's browser is not signed in there.

### The eleven first films were redrawn from their films

The gallery does not play the archived films; it redraws them. Its redrawings of the first films had been cut down to a point, a growing ring and a disc: no line, no triangle, no dividing sides. That is the thing Jos described as missing ("it had dividing lines from triangle to circle"; "it did the afterimage before the shrink"). He asked for Inversion, the face, first, and then for the other ten ("Yes, redraw them").

How it was done:

- Each film (`archive/early/*.mp4` in the research repository, read only) was read at ten frames a second. For every frame: where the figure is, how wide and how high, how bright at its centre, how much of it is lit, and whether the lettering changed [REAL: the films · CALCULATED: measurements of their frames].
- All eleven are made of the same few beats in different orders and at different speeds: a point; a line drawn out; a third point lifted to a triangle; the sides dividing, six, twelve, twenty-four, up to the circle; the circle going out; a disc or a glow coming up; the disc shrinking back to the point. The beats and each film's times are in `EARLY` in `public/dao/films.js`; one function draws them all.
- What each film has of its own: the first film counts 1, 2, 3, ∞, 0, 1 and ends on a glow gathering out of the empty field; Chapter 42 is the same under the verse; The Dao and Futuro end on a disc on a cross of two soft lines, which as the disc shrinks is seen to be one crossing of a lattice growing finer; Slow Cut is the turn at thirty-two seconds; Futuro 3D turns the plane in depth and ends on a grain-lit sphere; The Dao First has the sphere first; Flat Opening and Continuous Verse have the disc first; Ten Thousand Things begins on the ring it ended on.
- Each redrawing was then drawn at twelve moments beside its film's frames at the same moments: `docs/dao-first-films/films-and-redrawings-1.png` and `-2.png` (film above, redrawing below, for each film).

Known differences from the films [the redrawing is ours]:

- The lattice in The Dao and Futuro is plain bars; the film's bars glow and its cells have rounded corners.
- The sphere's grain is some hundreds of separate dots; the film's is a fine, dense speckle.
- The glow is a dozen flat rings, which show as bands; the film's is smooth.
- The turning of the plane in Futuro 3D and The Dao First is fitted to seven measured widths and five heights, not to every frame; the film's lines there are shaded rods, drawn here as heavier lines.
- After the fourth doubling of the sides nothing can be told apart at this size, so the later doublings are timed by rule from the earlier ones.
- The lettering follows each film's own lines and their times, but changes at once where the film fades or slides it; the films' small folio ("Dao De Jing 42") is not drawn.
- Tones: every film is drawn white on the gallery's black; The Dao's dark grey ground is not kept, its warm disc is.

The eleven earlier redrawings are kept as drafts, `<film>-first-redrawing`, the last eleven steps of the first thread.

### Not redrawn

- **Faceted Loop · Solid** in the gallery is a see-through wire figure with dots at its corners. The film is an opaque solid with lit, grained faces. The dividing lines are there; the finish is thinner than the film's.
- The cell passage of the planar loop films is drawn as dots and small triangles; the films show a mesh of triangular cells warped into the growing polygon.
- The other loop films were not compared with their films in this pass.

## How a draft is kept

The gallery already has drafts: a figure can be the working plate of another (`DRAFT_PARENTS` in `public/dao/taxonomy.js`), the library has a drafts scope, and a figure's sheet lists its drafts. Earlier versions of the chip-ladder and the fields-and-waves figures now use that.

- `scripts/dao-drafts/versions.json` lists the kept versions, oldest first: a label, a name, the commit that holds it.
- `node scripts/dao-drafts/snapshot.mjs` reads each listed commit and writes that version's own modules to `public/dao/versions/<label>/`, the plate of that version to `public/dao/drafts/chip_ladder_sky130.<label>.html`, and `public/dao/versions/index.js`, which the gallery imports. It also writes `public/dao/versions/ledger.json`.
- Each kept version of a figure is a figure of its own in the gallery, with the id `<figure>--<label>` (for example `/dao/#string-shape-travels--rule-pass-3`), titled with the version's name, registered as a draft of the figure it became. It is drawn by its own modules exactly as they were at that commit; they load only when it is first shown.
- A figure gets a draft for a version only if its own module differs from the version after it, so nothing is kept twice.
- **Before reworking a figure again: commit, add that commit to `versions.json`, run the script.** The version being replaced is then a draft before the first line changes.

What this does not keep: the gallery engine itself. An earlier figure is drawn on today's stage and gallery, so what belonged to the engine at the time is not reproduced: the light and dark dial that slid tone, captions swapped whole, hand steps that jumped, loops that wrapped. Those are in the commits named below and nowhere else.

## Kept versions

| Label | Name | Commit | What it was |
|---|---|---|---|
| `first-build` | first build | `726b37d` | As first built, before the rule against fades and cuts: parts appear and cross-fade, acts cut, figures loop. |
| `rule-pass-1` | rule, first pass | `87cda5e` | First pass on "no fades or cuts ever! one step at a time always": alpha ramps and cross-fades removed, one point of light on the plate. |
| `rule-pass-2` | rule, second pass | `3ee8c20` | Second pass: nets change box by box, hand steps play through and do not wrap, captions written on, tide figures redrawn part by part. |
| `rule-pass-3` | rule, third pass | `527ed6b` | Third pass: reverse hand steps, labels that swell, light figures rewritten, string and cradle carried, tide surfaces, plate un-carves before changing chip. |
| (current) | rule, fourth pass | this commit | The figures as they stand. |

## Figures and their drafts

21 figures have 77 kept drafts between them.

| Figure | Kept as drafts |
|---|---|
| `chip-light-and-mask` | `first-build`, `rule-pass-1`, `rule-pass-2`, `rule-pass-3` |
| `chip-layers-on-rock` | `first-build`, `rule-pass-1`, `rule-pass-2`, `rule-pass-3` |
| `chip-one-transistor` | `first-build`, `rule-pass-1`, `rule-pass-2`, `rule-pass-3` |
| `chip-one-gate` | `first-build`, `rule-pass-1`, `rule-pass-2`, `rule-pass-3` |
| `chip-counter-carry` | `first-build`, `rule-pass-1`, `rule-pass-2`, `rule-pass-3` |
| `chip-cpu-tinyqv` | `first-build`, `rule-pass-1`, `rule-pass-2`, `rule-pass-3` |
| `chip-gpu-tinygpu` | `first-build`, `rule-pass-1`, `rule-pass-2`, `rule-pass-3` |
| `fold-strip-is-the-counter` | `first-build`, `rule-pass-1`, `rule-pass-2`, `rule-pass-3` |
| `places-are-waves` | `first-build`, `rule-pass-1`, `rule-pass-2`, `rule-pass-3` |
| `fidelity-dial` | `first-build`, `rule-pass-1`, `rule-pass-2`, `rule-pass-3` |
| `depends-on-your-angle` | `first-build`, `rule-pass-1`, `rule-pass-2`, `rule-pass-3` |
| `string-shape-travels` | `first-build`, `rule-pass-1`, `rule-pass-2`, `rule-pass-3` |
| `string-octaves` | `first-build`, `rule-pass-1`, `rule-pass-2`, `rule-pass-3` |
| `cats-cradle-loop` | `first-build`, `rule-pass-1`, `rule-pass-2`, `rule-pass-3` |
| `light-on-a-line` | `first-build`, `rule-pass-1`, `rule-pass-2` |
| `light-in-a-cube-cell` | `first-build`, `rule-pass-1`, `rule-pass-2` |
| `faraday-ring-1831` | `first-build`, `rule-pass-1`, `rule-pass-2` |
| `faraday-filings-lines` | `first-build`, `rule-pass-1`, `rule-pass-2` |
| `maxwell-vortices-1861` | `first-build`, `rule-pass-1`, `rule-pass-2` |
| `tide-gauge-palmer` | `rule-pass-1`, `rule-pass-2`, `rule-pass-3` |
| `tide-predicter-thomson` | `rule-pass-1`, `rule-pass-2`, `rule-pass-3` |

## Plates in `public/dao/drafts/` on this branch

18 plates. Every one is linked from `public/dao/drafts/index.html` EXCEPT: chip_ladder_sky130.rule-pass-3.html.

- `angkor_wat_complete.html`
- `angkor_wat_v1_mandala_kernel.html`
- `angkor_wat_v2_composable_layers.html`
- `chip_ladder_sky130.first-build.html` (kept earlier version of the chip-ladder plate, from commit `a5c78e1`)
- `chip_ladder_sky130.html` (the chip-ladder plate as it stands)
- `chip_ladder_sky130.rule-pass-2.html` (kept earlier version of the chip-ladder plate, from commit `3295bfc`)
- `chip_ladder_sky130.rule-pass-3.html` (kept earlier version of the chip-ladder plate, from commit `527ed6b`)
- `evoked_figure_eight_pathhome.html`
- `fable_eight_shapes.html`
- `figure_eight_null_lightning.html`
- `fluid_lightning_lines.html`
- `fluid_lightning_tornado.html`
- `null_point_anthology.html`
- `null_point_lightning.html`
- `null_point_lightning_hd.html`
- `water_tornado_bottles.html`
- `webgl_crt_plasma_vortex.html`
- `zen_figure_eight_lightning.html`

## Drafts that are not on this branch

Seen on 10 December 2026 in the main checkout of the repository, uncommitted, the work of another session; not touched, not copied, and not in the list above:

- `public/dao/drafts/antikythera_3d_reconstruction.html`
- `public/dao/drafts/astronomical_and_mechanical_observatory.html`
- `public/dao/drafts/axis_mundi_cosmologies_3d.html`
- `public/dao/drafts/jacquard_loom_3d.html`
- `public/dao/drafts/mayan_spheres_calendar_translator.html`

That checkout also has uncommitted changes to `public/dao/drafts/index.html`, `dao.js`, `dao.css`, `index.html`, `stage.js`, `taxonomy.js`, `views.js`, `gears-and-rays.js`, `mechanisms.js`, `vortex-lightning.js` and a new `dictionary.js`. Six of those files are also changed on this branch, so bringing the two together is a merge to be done by hand; nothing here has been merged with them.

## Not kept as drafts

- The 254 figures made before this work, and their plates, are untouched by it, so there is nothing of theirs to keep.
- Scratch scripts used to splice code during the work were in a temporary folder and are not kept; what they did is in the commits.
