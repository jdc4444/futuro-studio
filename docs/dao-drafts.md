# /dao drafts: what is kept, and where

Jos, 10 December 2026: "fix the ones that still break the rule. make sure you keep track of all drafts". Earlier he had said of the gallery that "a few different agents have done their pass on futuro.studio/dao and stuff keeps getting simplified compared to how it looked". This note is the ledger. My reading of "keep track of all drafts" is: no rework may lose how a figure looked before it; that reading is mine, not his words.

## What /dao opens on

Jos, 10 December 2026: "can you make sure the "main draft" of the initial dao animation is the entrypoint for site? its family of variations can be tucked behind it as drafts".

- The first Dao animation is "Geometry of Nothing". Thirty-one cuts of it are in the gallery: eleven first films, seventeen loop films, three cell studies.
- Its main draft is taken to be the cut the archive names Final, shown as **The Whole Turn** (`film-root-final`). That choice is mine, from the file's name and from the table already calling it the milestone; Jos did not name the cut. It is one line to change: `ENTRY` in `public/dao/taxonomy.js`.
- `/dao/` with no figure named now opens on it. Before, it opened on the first cut ever made (`film-early-geometry-of-nothing`), a point and rim with no caption.
- The other thirty cuts are drafts of it. Four of them used to stand as figures of their own, three with a few drafts each: Geometry of Nothing (the first cut), Chapter 42, Flat Opening, 3D Fluid Inversion. They are now drafts too. Every cut keeps its own address.
- The library's Canon view now shows 233 figures and its Plates view 119.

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
