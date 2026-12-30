# Futuro

Source for [futuro.studio](https://futuro.studio), deployed as a static GitHub Pages site.

## Development

```bash
npm ci
npm run dev
```

`npm run build` pre-renders the site into `dist/client`. Pushes to `main` deploy through GitHub Actions.

`npm run check:scroll` plays simulated trackpad and mouse-wheel streams through the scroll gesture gate
(`app/pilot/pilot-navigation.ts`): one swipe must move one project, a follow-up swipe a second one. Run it after
touching the gate or the wheel handler in `app/pilot/pilot-projects.tsx`.

## Dao clippings

The code-brackets icon in the Dao dock opens `/dao/clippings/`. Cards preserve the text of each Markdown fence and link to its source when available. Search and the Binary, Dots, Code and Text filters work together. Import merges a Dao clippings JSON file into the current browser. Clear imports removes that copy.

The public catalog is a reviewed selection of expressions from Dao and Geometry of Nothing. It keeps the original spacing, uses topic labels and omits chat links and personal metadata. Personal catalogs belong outside the Pages checkout. The indexer uses Python 3.14 or later and `markdown-it-py` (4.x). It reads active and archived Codex chats, including compressed rollouts awaiting projection into the history database. For example:

```sh
python3 scripts/dao-clippings.py --codex ~/.codex --device MacBook > ~/clippings.json
python3 scripts/dao-clippings.py --chatgpt ~/Downloads/conversations.json --merge ~/clippings.json > ~/all-clippings.json
```

The owner service in `scripts/serve-dao-clippings.py` reads an atomically replaced private catalog and serves it behind Tailscale Serve. It checks the owner identity and device addresses supplied by the private proxy. A personal gallery link can set its HTTPS origin in the URL fragment as `#archive=…` and open the private viewer. Later visits from the Dao dock open the public gallery with an **Open private archive** link on that paired browser. **Disconnect private archive** in the private viewer removes the pairing.

## Dao glyph standard

The [glyph standard](https://futuro.studio/dao/glyphs/) indexes exact grapheme clusters at pinned Geometry, Futuro and Alignment revisions. The die, Wordcel and dreidel share its inscription fonts. The page links the six packet marks to the frozen station records, distinguishes similar Unicode characters and identifies regional Han forms.

To regenerate the public repertoire from local Git checkouts, run the two scripts below. The first reads the committed blobs at the revisions listed in the script. The second subsets pinned open fonts with their shaping tables and writes the catalogue, styles and attribution into `public/dao/glyphs`. Pages builds use those checked-in assets.

```sh
uv run --script scripts/glyph-repertoire.py /path/to/geometry-of-nothing /path/to/alignment-archive-browser --output /tmp/dao-repertoire.json
uv run --script scripts/glyph-type.py /tmp/dao-repertoire.json /tmp/dao-font-cache
```

With HarfBuzz’s `hb-shape` installed, `uv run --script scripts/check-glyph-type.py` checks the released font subsets against every catalogue entry, including the decomposed outlines required for Thai shaping.

With Chromium and `playwright-cli` installed, `node scripts/check-glyph-browser.mjs https://futuro.studio/dao/glyphs/` pages through the live catalogue and checks the actual font that painted each visible specimen.
