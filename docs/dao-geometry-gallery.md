# Dao and Geometry of Nothing

## Request and design

The request was to bring unpublished work onto Dao at the standard of the existing gallery. The follow-up narrowed the scope to Dao and Geometry of Nothing. The visual reference was Dawn on Glass. The two new native figures have their own design records in [the atlas handoff](atlas-dao-handoff.md) and [the figure-eight study](dao-three-body-thread.md).

The [Studies tab](/dao/?index=1&plates=studies) groups 62 additional working plates. It is visible from the main index. A plate opens its own controls and a deep link into its player. The grid uses a rendered preview of the actual study and keeps the application code out of the index. Where a figure needs an explanatory page, the figure and its controls come first. Text and coverage counts refer to the source edition. They are not independent replication results.

## Source editions and boundaries

| Source in the Dao or Geometry of Nothing working archives | Figures | What is shown |
| --- | ---: | --- |
| Paper I, Observer 01 | 12 | Counting, reading, projection and indexing experiments. The speech examples are constructed. Giza is a model placement. |
| Paper I, Geometry of Nothing | 8 | Carry, pulse, projection, ruled surfaces, walker, dimension ladder, rooms of mind and information causality. The last figure charts 40 depths. |
| Paper II, Alignment | 7 | Choice costs and comparisons of mathematical structures. Similarities do not establish transmission. |
| Paper III, The Field Atlas | 4 | Modes of transmission, chronology, clock comparisons and archive coverage. |
| Migration and Lineage, Dao player | 5 | Separate modeled globe, paternal and maternal trees, demography and spatial diagnostics. Treat positions, population distributions, connections and reported fit as model outputs. The player references [Behar et al.](https://doi.org/10.1016/j.ajhg.2012.03.002), [Ragsdale et al.](https://doi.org/10.1038/s41586-023-06055-y), [IntCal20](https://doi.org/10.1017/RDC.2020.41), [SHCal20](https://doi.org/10.1017/RDC.2020.59) and [UN World Population Prospects](https://population.un.org/wpp/). |
| Paper 34, Drawing Time | 4 | The 260-day construction uses the archived clock convention. The relief, contours and separable parts adapt [Aztec calendar by Keepscases](https://commons.wikimedia.org/wiki/File:Aztec_calendar.svg). The drawing and derived geometry are under [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). The separations are cuts in the drawing, not archaeological joints. |
| Sky and Count | 6 | Diagram-only editions with references alongside the figures. The ideal transit, bearing and common-light experiments use the assumptions given in each figure. |
| Dao mesh stage and One Program in Dao | 8 | Four rig and mesh demonstrations and four procedural drawings. The architectural meshes are schematic. OBJ import runs on the viewer's device. |
| Dao spectral studies | 3 | Procedural tetrahedral fold, loom and angular interference. |
| A Hundred Mirrors, prehistoric vectors, harmonic lattice, Way board and kinship suite | 5 | Geography, drawing, sorting and model comparison. The mirror routes are illustrative. The marks are derived lines with source records, including [SHFA](https://shfa.dh.gu.se/image/109206) and the [University of Victoria record](http://hdl.handle.net/1828/1402). |

The publication unit is the playable study. Private source plates, reading notes, raw review data, conversation records and development copies stay outside the public export. Earlier Dao versions with an existing gallery destination retain that destination.

## Verification

Build with `npm run build`. Serve `dist/client` over HTTP and pass the origin to `node scripts/check-dao-studies.mjs` and `node scripts/check-atlas-dao.mjs`. Both checks use Playwright. The first exercises the study grid, navigation, thumbnails and player controls on narrow and wide screens. The second checks the exported atlas manifest, six distinct frames, view links and orbit gestures. The separate calendar comparison covered every day from 1901-01-01 through 2100-12-31 against the archived Paper 34 clock, including sign, number, slot and caption.
