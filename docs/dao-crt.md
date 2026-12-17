# Dawn at Giza on a cathode ray tube

The study lives at `/dao/crt/` and appears under **Films** in Dao. It uses the gallery’s local Three.js, Raleway, original Giza recordings and camera code. No remote model, video host or inference service is needed. The main demonstration opens on the 19-inch Electrohome G07. Open `/dao/crt/?timeline&film=2` for a continuous history of the picture with *Three summits*.

## Design thread · 17 December 2026

The request was to build the CRT to the detail of the CPU and Giza studies, include the wiring and electronics, and have it actually play the dawn films. The follow-up was “this is very 'hd' would love to be able to see ie earliest onwards”. That led to two ways of comparing formats. In the player, choose **Play all eras** to change the format every four seconds while the film keeps running. The exported *Through the eras* repeats the same four-second passage in each format, which keeps the composition fixed for comparison.

The three sources are *One sky* and *The mirage* from the existing 15-second motion library, plus *Three summits* recorded from the [original morning camera path](../public/dao/drafts/paper/giza-dawn-03/index.html). The latter uses the original scene's WebAssembly renderer, 720 samples of its spline at 24 frames per second and no interface overlay. The Giza films are silent.

## How to inspect the instrument

- Drag to orbit. Shift-drag to pan. Pinch or scroll to zoom. Double-click to refit. Use **Glass** for the picture and **Phosphors** to resolve its stripes.
- Try **Behind → Layer** to separate the faceplate, mask, funnel, yoke, gun, boards and harness. The flying leads interpolate between their two moving anchor points. **Controls → Build** plays or scrubs twelve assembly stages. **Dim** steps through materials, lines and points.
- In **Section**, use **Controls → Circuit → Step line** or drag **Beam position**. A slowed highlight follows the scan. The beam paths and moving wire markers are illustrations. The three electron paths have no intrinsic color.
- Try **White field → Circuit → Red · S2 → Open path**. The screen goes cyan. Restore the path. Find **neck.R105**, adjust the drive directly at its board location, then compare **neck.R114** for black level. **main.R105** is a separate resistor. The selected path can be opened as a group. A component with no assigned electrical behavior remains a drawing reference.
- **Picture** includes geometry, convergence, focus, drive, cutoff, interference and supply controls. The regulator trips above the simulated threshold. Lower the setting, then cycle power or choose **Reset all**. These are simulated controls. This study provides no live equipment servicing procedure.

## Picture formats

| Selection | Scan used in the study | Interpretation |
| --- | --- | --- |
| 30 vertical | 30 vertical sweeps at 12½ pictures/s, 3∶7 | [Baird mechanical standards](https://www.earlytelevision.org/mechanical_standards.html). Bottom up, right to left, cropped to a portrait aperture. Amber represents the neon display, which preceded widespread electronic reception. |
| 40 lines | 40 horizontal lines, 14 pictures/s | [Takayanagi's receiving CRT](https://www.kahaku.go.jp/exhibitions/vm/past_parmanent/rikou/electronics/takayanagitv.html). The tint, aperture and playback rate are illustrative. |
| 405i | 405 total lines, up to 385 active, 50 fields/s, 5∶4 | The early British service parameters in the [BBC Year Book, 1936, scan 144](https://www.worldradiohistory.com/UK/BBC/BBC-Annual/BBC-Year-Book-1936.pdf#page=144). |
| 525i | 60 fields/s in monochrome, 59.94 in color | [US transmission standards, §3.682, p. 9126](https://docs.fcc.gov/public/attachments/FCC-55-1097A1.pdf#page=86). The model chooses 480 active rows. Color uses reduced chroma bandwidth. RF transmission, a full NTSC decoder and historical camera optics are outside this calculation. |
| G07 RGB | 6.144 MHz, 384 × 264 total, 288 × 224 active, 16 kHz horizontal, 60.606 Hz vertical | One [documented arcade timing](https://github.com/mamedev/mame/blob/master/src/mame/pacman/pacman.cpp#L3461) drives the monitor. The analog face has no fixed pixel matrix. |
| 480p | 640 × 480 at 59.94 pictures/s | Progressive comparison. This needs different sweep hardware. |
| Source | 24 pictures/s | Shows decoded detail with the historical scan pattern bypassed. The source recordings bound resolution. The modeled picture controls and curved glass still apply. |

The historical settings compare the signals on one chassis. They do not reconstruct a collection of different period receivers. The 30-line mode is a visual comparison with a mechanical display. The monitor's working input model is direct RGB.

## Evidence and limits

The [January 1981 Electrohome 54-7294-01 manual, pp. 11–13](https://www.arcade-museum.com/manuals-monitors/Electrohome-G0719-January-1981.pdf#page=11) supplies the SU-3032A and SU-1133A layouts and the 00-4147-04 schematic. The main board has 273 annotated positions and the neck board 41, including headers and jumper wires. A separate extraction produces 450 outlines of screened copper. Printed markings interrupt some traces, so **450 is a count of contours, not electrical nets**. Some values, package orientations and coordinates remain uncertain. The harness includes 34 deforming leads plus the degaussing loop and grounding spring. The connection checks verify continuity of the drawn endpoints while moving. They cannot verify the exact routing of a physical specimen.

The [later manual, parts list and layouts](https://www.thegeekpub.com/wp-content/uploads/2023/02/Electrohome-G07-13in-and-19in-Service-Manual.pdf#page=11) provides a second check. The drive pots use the parts-list 200 Ω range, while the January schematic shows 220 Ω. [Midway's service bulletin, p. 45](https://arcarc.xmission.com/PDF_Monitors/Bally%20Midways%20Trouble%20Shooting%20Monitors%20Part%202.pdf#page=48) distinguishes shielding by tube type. The modeled 19VJTP22 uses the external shield. The [in-line gun and mask diagrams](https://earlytelevision.org/pdf/sect_1a_article.pdf#page=6) and [RCA manufacturing account, section III](https://one-electron.com/Archives/Tube/RCA/RCA%20197-%20Color%20Television%20Picture%20Tube%20Manufacturing.pdf#page=34) guide the internal construction. Tube and envelope dimensions, lead bends, coil turns, mask pitch and materials are estimates.

The video stage solves an approximate transistor front end at 256 input levels. The solver uses fixed transistor parameters. The neck transfer, cutoff, power, heater, protection, beam current, loading, focus, convergence and decay stages are reduced models. The fragment shader receives the resulting drive buffer, reconstructs the scan spot and integrates stripe coverage with distance. It never reads a video texture directly. The study has no complete transistor-level transient solve, calibrated phosphor measurements or verified pin-by-pin netlist. The [luminance artifact measurements by García-Pérez and Peli](https://pelilab.partners.org/papers/monitor/artifacts_cathode.pdf) illustrate why an actual display would need instrument measurements.

## Reproduction and checks

Run from the repository root with npm dependencies installed. For browser tests and film capture, use Playwright with Chromium and WebKit installed. Set `PLAYWRIGHT_PATH` to its module directory if installed elsewhere. The film scripts use FFmpeg. The player works from the production output or any ordinary static server that supports byte ranges and the right media types.

```sh
node scripts/crt/check.mjs
npm run build
node scripts/crt/portable.mjs outputs/dao-crt/Dawn-on-glass.html
# Serve dist/client on a loopback HTTP port in another terminal.
node scripts/crt/browser.cjs http://127.0.0.1:49187/dao/crt/
ENGINE=webkit node scripts/crt/browser.cjs http://127.0.0.1:49187/dao/crt/
node scripts/crt/browser.cjs "file://$PWD/outputs/dao-crt/Dawn-on-glass.html"
node scripts/crt/film.cjs outputs/dao-crt/Dawn-at-Giza.mp4
node scripts/crt/film.cjs outputs/dao-crt/Through-the-eras.mp4 --timeline
```

Set `CRT_URL` for a different capture URL and `CRT_OUTPUT` for a separate test directory. The automated checks exercise the three films in all eight modes, scan parity, RGB isolation, supply protection and recovery, a directly adjusted trimmer, the ten camera views, probe search, assembly, exploded leads, a 390 × 844 viewport and gallery navigation. Geometry and contrast checks catch a blank camera even if its button works. A browser viewport is the extent of mobile testing.

The following optional regeneration commands replace checked-in assets. The January manual has SHA-256 `e1530e14e7a882ce373642c39dad0c6e9b3c5fd6e78277cdc9e8e333a08ef218`. The copper extractor needs Poppler, NumPy and OpenCV. The manual itself stays outside the site.

```sh
python3 scripts/crt/extract-copper.py /path/to/54-7294-01.pdf
node scripts/crt/record-dawn.cjs
```

When changing a film, regenerate its poster and VP9 WebM alternate in `public/dao/crt/media` before rebuilding the portable file. The three thumbnails and three fallback films are already included.
