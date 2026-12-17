# Human Population Atlas in Dao

The study lives at `/dao/human-population-atlas/`. The Pass and confirm view can
be opened directly with `?turn=5`.

The Dao canvas opens on a rotatable globe with a dotted graticule and site coverage
aggregated into 10-degree cells. Drag or use Shift and the arrow keys to orbit. Play starts
a slow spin. The views below the globe show the founding chronology bounds, the White
Sands revision sequence, demographic evidence kinds, calibration outcomes and the
Pass and confirm checks. The Sources and coverage panel links the underlying records
and lists open questions.

The globe uses the public-domain Natural Earth 1:110m coastline. The vendored lines
come from the v5.1.2 repository tag with coordinates rounded to three decimal places
for display. The source digest is recorded in `atlas-coastlines.js`.

The atlas repository generates `public/dao/atlas-data.js` from the checked local export.
The generated module contains the map manifest hash and the data the renderer uses.
The large evidence files remain with the atlas build.

```sh
python3 -m pipeline.export catalog --version 0.2.0 --out build/export/0.2.0
python3 -m pipeline.export check build/export/0.2.0 --receipt build/atlas-map-receipt.json
python3 -m pipeline.export dao build/export/0.2.0 build/atlas-map-receipt.json /path/to/futuro-studio/public/dao/atlas-data.js
```

The site build generates the study's deep-link page. Run
`node scripts/check-atlas-dao.mjs <preview-origin>` with Playwright available to verify
the desktop and mobile handoff, distinct canvas frames, shareable final view and manifest
binding. A second argument writes screenshots.

## Design thread

Codex thread `01a25987-e02c-7482-8a64-5cab23330890`, 9 December 2026.

The atlas handoff started as six evidence views in the Dao player. The review
asked for the globe to lead, using Mirror Count Sphere as the reference. The
study now opens on a rotatable globe and keeps it visible through every view,
including Pass and confirm. [Mirror Count Sphere](https://futuro.studio/dao/mirror-count-sphere/)

## Evidence and citations

The renderer payload is from Atlas export 0.2.0. The verified map manifest has
SHA-256 `b3cde03c64b93aa8992ec2e08a5e3e9d6e0b0f3ddab1fce568ce6c76e6ba682a`.
Three founding cases and 33 attached files passed the map check. The final screen
records the outstanding blind research agreement, OxCal comparison, HYDE 3.5
grids and World Bank female and male tables. [Renderer payload](../public/dao/atlas-data.js)

- Natural Earth supplies the 1:110m coastline used as geographic context. [Coastline source](https://www.naturalearthdata.com/downloads/110m-physical-vectors/110m-coastline/) · [Pinned vector file](https://github.com/nvkelso/natural-earth-vector/blob/v5.1.2/geojson/ne_110m_coastline.geojson)
- Jebel Irhoud. Hublin and colleagues report the fossils, and Richter and colleagues report the thermoluminescence dating. [Fossil paper](https://doi.org/10.1038/nature22336) · [Dating paper](https://doi.org/10.1038/nature22335)
- Omo I. Vidal and colleagues establish the minimum-age constraint using volcanic deposits. [Eastern Africa dating study](https://doi.org/10.1038/s41586-021-04275-8)
- White Sands. The revision view follows the footprint chronology from the earlier studies to the refined sequence. [Original chronology](https://doi.org/10.1126/science.abg7586) · [Independent age estimates](https://doi.org/10.1126/science.adh5007) · [Refined chronology](https://doi.org/10.1126/sciadv.aeh0707)
