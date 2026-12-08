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

The public starter catalog contains the Way example. Personal catalogs belong outside the Pages checkout. The indexer uses Python 3.14 or later and `markdown-it-py` (4.x). It reads active and archived Codex chats, including compressed rollouts awaiting projection into the history database. For example:

```sh
python3 scripts/dao-clippings.py --codex ~/.codex --device MacBook > ~/clippings.json
python3 scripts/dao-clippings.py --chatgpt ~/Downloads/conversations.json --merge ~/clippings.json > ~/all-clippings.json
```

The owner service in `scripts/serve-dao-clippings.py` reads an atomically replaced private catalog and serves it behind Tailscale Serve. It checks the owner identity and device addresses supplied by the private proxy. A personal gallery link can set its HTTPS origin in the URL fragment as `#archive=…`. The browser remembers that choice for later visits from the Dao dock. A paired browser opens the private viewer directly. Disconnect private archive switches it back to the public catalog.
