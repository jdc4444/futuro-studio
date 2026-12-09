# Human Population Atlas in Dao

The study lives at `/dao/human-population-atlas/`. The Pass and confirm view can
be opened directly with `?turn=5`.

The Dao canvas draws the founding chronology bounds, the White Sands revision sequence,
10-degree site coverage, demographic evidence kinds, calibration outcomes and verification
status. The Sources and coverage panel links the underlying records and lists open questions.
Filled marks in Pass and confirm mean the corresponding check passed. Open marks mean
the check remains pending.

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
