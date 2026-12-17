# Dawn at Giza · Seven machines

The [main study](../public/dao/crt/index.html) at `/dao/crt/` opens on the 1982 Electrohome G07 in **Picture** with **Layer** on. It appears under **Films** in Dao. Use `?machine=0` for the Baird disc or `?machine=5&camera=Picture&layer=1` for the opening view. **Instrument notes → Open the G07 circuit lab** leads to the original 19-inch Electrohome study at `/dao/crt/lab.html`. The earlier film, view, comparison and timeline URLs still open the lab. Both players use local Three.js, Raleway and Giza recordings.

The online G07 Picture view starts with a compressed 288 × 224 replay while the voltage recording downloads. `node scripts/crt/spice/display.mjs` derives all 360 frames from the recorded cathodes, field supply and gun curve. The live glass shader applies the scan and phosphor pattern. Playback switches to the full recording when buffered. Pausing, seeking, opening the instrument notes, changing views or using the assembly controls also requests the original samples. The circuit lab and offline editions use the voltage samples directly.

## Seven mechanisms and their assembly

The follow-up asked to see what was behind each display, starting in the 1920s, and to watch it being built piece by piece as in the CPU study, including the insides of the transistors. Each machine receives the entire 15-second *One sky* sequence. Switching receivers preserves the film position. The order starts with mechanical reception, then moves to a hybrid scanner and electronic reception. The years identify examples of each technology.

Choose **Build** to start from a bare bench. **−** and **+** remove and install one named part. Drag the assembly slider, choose a chapter, or change the speed from one to 48 steps per second. **Finish** restores the complete instrument. A turn of the film clock is independent of the build. **Behind** exposes the chassis, **Section** reveals the beam path and **Layer** separates assemblies. Drag to orbit, shift-drag to pan and pinch or scroll to magnify. The notes panel has power and a different fault for each set.

Each last camera button opens a lamp, tube, valve or transistor. Tap a part to highlight it, then tap its name to stop the build at the corresponding step. For example, open `/dao/crt/?machine=5&camera=Inside&paused`, choose **Layer**, then **Build**. The machine and device have separate assembly positions. A step can include a subassembly such as a wound coil or a resistor with its bands and leads. The last machine step applies power. The 2,947 machine and 122 device steps describe the geometry in this study. They do not constitute factory parts lists or manufacturing instructions.

| Machine | Build + device steps | What produces the image |
| --- | ---: | --- |
| Baird Televisor | 101 + 7 | The [disc instructions and figure 1, scans 6–7](https://www.earlytelevision.org/pdf/baird_televisor_brochure.pdf#page=6) inform the 20-inch wheel and 750 rpm drive. Thirty apertures sweep a 3∶7 window from bottom to top, progressing from right to left. The first and last three are wider. Polar coordinates drive both the holes and the integrated neon exposure. **Instant → Picture** looks through the physical cutouts. |
| Takayanagi | 168 + 10 | The [Takayanagi Foundation, pp. 16–17, figures 3–7](https://takayanagi.or.jp/sub/pdf/book/visual.pdf#page=22) describes a 40-line scanner at 14 pictures per second. **Scanner** withdraws the illuminator to show the moving Giza transparency and aperture position. This substitutes a film for the original stationary character. A photocell response, valve transfer and two pairs of electrostatic plates write a monochrome image. The green tint is illustrative. |
| Marconiphone 702 | 463 + 21 | The [December 1936 specification, p. 695](https://earlytelevision.org/pdf/sw-tv_12-36.pdf#page=3) gives a 9½ × 8 inch image in a 45° lid. The shader reflects the viewing ray onto the horizontal screen. The study uses the positive-modulation 405-line option at 50 fields per second. |
| RCA 630TS | 543 + 21 | A negative-modulation envelope drives a monochrome 10BP4 at 525 lines and 60 fields per second. See the [RCA 630TS chassis layout, scan 5](https://earlytelevision.org/pdf/rca_630ts_sams_54.pdf#page=5). |
| RCA CT-100 | 652 + 21 | A composite waveform sampled four times per color cycle carries luminance and two quadrature channels. The decoder feeds the three guns and triangular phosphor pattern. See [RCA service data, figure 44](https://www.earlytelevision.org/pdf/rca_ctc2_service_data.pdf#page=26). |
| Electrohome G07 | 679 + 21 | Each film frame reads three cathode voltage traces from the coupled 23-discrete-transistor model described below. See the [Electrohome service drawing](https://www.arcade-museum.com/manuals-monitors/Electrohome-G0719-January-1981.pdf#page=13). |
| VGA monitor | 341 + 21 | A representative monitor receives terminated analog RGB, with bandwidth limits and separate sync, at 640 × 480 progressive. Compare the [IBM timing chart](https://www.ibm.com/docs/en/power11/9242-21T?topic=display-supported-resolution-timing-charts). |

The [scan and signal code](../public/dao/crt/receiver.js) uses the source film for six sets. Their chassis, wiring, filters, optical profiles, phosphor characteristics and amplifier behavior are reconstructions with estimated parameters. They lack full component-level circuits, RF tuners, audio and measured optical calibration. The first two images each have one brightness channel. The G07 alone uses a recorded ngspice transient for the complete film. Its model has the limits detailed below. The camera export samples the most recent disc scan at the midpoint of each 24 fps frame and weaves the two most recent fields on interlaced sets. The early shaft close-ups run at 1/48 speed. The adjacent picture runs in real time.

### Inside X102

The [device cutaway](../public/dao/crt/benchParts.js) shows a representative vertical NPN in an opened package. Follow the collector paddle through the solder, substrate and epitaxial region, then the thin base, four emitter fingers, oxide windows, metal contacts, bond wires and passivation. The colors identify regions and the thicknesses are exaggerated. The structure follows the [Toshiba bipolar transistor overview, p. 3](https://toshiba.semicon-storage.com/content/dam/toshiba-ss-v3/master/en/semiconductor/knowledge/e-learning/discrete/discrete-basic-chap3_en.pdf#page=3). The exact X102 die layout and process are unknown. The moving points illustrate relative current.

The [X102 probe](../scripts/crt/spice/junction.py) sweeps the coupled neck amplifier at 256 DC operating points, checks monotonicity and checks that the three terminal currents sum to zero within 1 nA. The player uses the red cathode voltage to interpolate a DC equivalent for the base–emitter voltage and signed terminal currents. It labels values outside the sweep as limited. Stored transients contain cathode voltages only. The inferred currents omit charge storage and the cutaway does not solve semiconductor transport. *Inside a transistor* spends one second per assembly step, then moves the probe across active row 113 over all 360 film frames.

## Original G07 lab · Design thread · 17 December 2026

The request was to build the CRT to the detail of the CPU and Giza studies, include the wiring and electronics, and have it actually play the dawn films. The follow-up was “this is very 'hd' would love to be able to see ie earliest onwards”. That led to two ways of comparing formats. In a live source, choose **Play all eras** to change the format every four seconds while the film keeps running. The exported *Through the eras* repeats the same four-second passage in each format, which keeps the composition fixed for comparison.

The three sources are *One sky* and *The mirage* from the existing 15-second motion library, plus *Three summits* recorded from the [original morning camera path](../public/dao/drafts/paper/giza-dawn-03/index.html). The latter uses the original scene's WebAssembly renderer, 720 samples of its spline at 24 frames per second and no interface overlay. The Giza films are silent.

The next request was to refine the surfaces and light, finish the windings and phosphor response, and push the simulation down to individual transistors. The first recording covered two seconds. The follow-up was to play all of *One sky* through that circuit in every style. The G07 lab opens on the complete 15-second **SPICE · One sky**. Choose **One sky** for live drive and cutoff, then **Controls → Circuit → Play SPICE film** to return to the recorded voltages.

Choose **All eight styles** or open `/dao/crt/?compare` to see one moment on all eight displays. Pause, seek or magnify the same patch of glass at 1×, 4× or 12×. Choose a screen to fill the view without seeking. **Play all eras** with the recording selected runs each format for the full film. The eight-screen export pairs the complete views with 12× strips of the west slope. The two-minute edition has one chapter per format.

## How to inspect the G07 lab

- Drag to orbit. Shift-drag to pan. Pinch or scroll to zoom. Double-click to refit. Use **Glass** for the picture and **Phosphors** to resolve its stripes.
- Try **Behind → Layer** to separate the faceplate, mask, funnel, yoke, gun, boards and harness. The flying leads interpolate between their two moving anchor points. **Controls → Build** plays or scrubs twelve assembly stages. **Dim** steps through materials, lines and points.
- In **Section**, use **Controls → Circuit → Step line** or drag **Beam position**. A slowed highlight follows the scan. The beam paths and moving wire markers are illustrations. The three electron paths have no intrinsic color.
- Try **White field → Circuit → Red · S2 → Open path**. The screen goes cyan. Restore the path. Find **neck.R105**, adjust the drive directly at its board location, then compare **neck.R114** for black level. **main.R105** is a separate resistor. The selected path can be opened as a group. A component with no assigned electrical behavior remains a drawing reference.
- **Yoke** exposes the vertical windings. **Saddles** removes the ferrite and outer windings. **Flyback** opens the transformer. Use the button just above its name to work inward to the primary. **Degauss** shows the wire under the insulating wrap.
- **Circuit** has a trace menu. RGB follows the displayed row. The P22 trace compares the three decay curves over one millisecond. Voltage and current traces replay a separate bench experiment with test pulses. **Instant** removes the dim guide image and locator and shows a single instant in the scan. The large dark area is expected.
- **Picture → Lighting** selects Studio, Dark room or Workbench. The scene uses different metalness and roughness for sheet steel, tin, copper, enamel, rubber, phenolic and ceramic. The faceplate and chassis reflect the same studio sources. Lighting and reflectance are art-directed estimates.
- **Picture** includes geometry, convergence, focus, drive, cutoff, interference and supply controls. The regulator trips above the simulated threshold. Lower the setting, then cycle power or choose **Reset all**. These are simulated controls. This study provides no live equipment servicing procedure.

## Picture formats in the G07 lab

| Selection | Scan used in the study | Interpretation |
| --- | --- | --- |
| 30 vertical | 30 vertical sweeps at 12½ pictures/s, 3∶7 | [Baird mechanical standards](https://www.earlytelevision.org/mechanical_standards.html). Bottom up, right to left, cropped to a portrait aperture. Amber represents the neon display, which preceded widespread electronic reception. |
| 40 lines | 40 horizontal lines, 14 pictures/s | [Takayanagi's receiving CRT](https://www.kahaku.go.jp/exhibitions/vm/past_parmanent/rikou/electronics/takayanagitv.html). The tint and aperture are illustrative. The 14 pictures per second follow the foundation history linked above. |
| 405i | 405 total lines, up to 385 active, 50 fields/s, 5∶4 | The early British service parameters in the [BBC Year Book, 1936, scan 144](https://www.worldradiohistory.com/UK/BBC/BBC-Annual/BBC-Year-Book-1936.pdf#page=144). |
| 525i | 60 fields/s in monochrome, 59.94 in color | [US transmission standards, §3.682, p. 9126](https://docs.fcc.gov/public/attachments/FCC-55-1097A1.pdf#page=86). The model chooses 480 active rows. Color uses reduced chroma bandwidth. RF transmission, a full NTSC decoder and historical camera optics are outside this calculation. |
| G07 RGB | 6.144 MHz, 384 × 264 total, 288 × 224 active, 16 kHz horizontal, 60.606 Hz vertical | One [documented arcade timing](https://github.com/mamedev/mame/blob/master/src/mame/pacman/pacman.cpp#L3461) drives the monitor. The analog face has no fixed pixel matrix. |
| 480p | 640 × 480 at 59.94 pictures/s | Progressive comparison. This needs different sweep hardware. |
| Source | 24 pictures/s | Shows decoded detail with the historical scan pattern bypassed. The source recordings bound resolution. The modeled picture controls and curved glass still apply. |

The lab’s historical settings compare the signals on one chassis. The main player above reconstructs different mechanisms. The 30-line mode is a visual comparison with a mechanical display. The monitor's working input model is direct RGB.

## Evidence and limits

The [January 1981 Electrohome 54-7294-01 manual, pp. 11–13](https://www.arcade-museum.com/manuals-monitors/Electrohome-G0719-January-1981.pdf#page=11) supplies the SU-3032A and SU-1133A layouts and the 00-4147-04 schematic. The main board has 273 annotated positions and the neck board 41, including headers and jumper wires. A separate extraction produces 450 outlines of screened copper. Printed markings interrupt some traces, so **450 counts visible copper contours**. Some values, package orientations and coordinates remain uncertain. The harness includes 34 deforming leads plus the degaussing loop and grounding spring. The connection checks verify continuity of the drawn endpoints while moving. They cannot verify the exact routing of a physical specimen.

The [later manual, parts list and layouts](https://www.thegeekpub.com/wp-content/uploads/2023/02/Electrohome-G07-13in-and-19in-Service-Manual.pdf#page=11) provides a second check. The drive pots use the parts-list 200 Ω range, while the January schematic shows 220 Ω. [Midway's service bulletin, p. 45](https://arcarc.xmission.com/PDF_Monitors/Bally%20Midways%20Trouble%20Shooting%20Monitors%20Part%202.pdf#page=48) distinguishes shielding by tube type. The modeled 19VJTP22 uses the external shield. The [in-line gun and mask diagrams](https://earlytelevision.org/pdf/sect_1a_article.pdf#page=6) and [RCA manufacturing account, section III](https://one-electron.com/Archives/Tube/RCA/RCA%20197-%20Color%20Television%20Picture%20Tube%20Manufacturing.pdf#page=34) guide the internal construction. Tube and envelope dimensions, lead bends, coil turns, mask pitch and materials are estimates.

### Magnetic geometry

The yoke follows the saddle and toroid arrangement illustrated in [Hitachi's deflection-yoke patent](https://patents.google.com/patent/CA1128600A/en). The service manual gives no winding schedule for A29779-D. The model uses two parallel 72-turn saddles of 0.296 mm wire and two series 130-turn toroids of 0.115 mm wire. Their centerlines give 41.27 m and 32.70 m of copper, respectively. With a resistivity of 0.01724 Ω mm²/m, the pairs give 2.585 Ω and 54.271 Ω at 20 °C, excluding terminal exits. The SPICE deck uses those resistances. A midpoint Biot–Savart integral through the active turns gives the axial distribution of transverse field in air. The ray path integrates that distribution twice and normalizes deflection at the glass. This leaves the absolute landing position subject to the raster model. Ferrite saturation, hysteresis and off-axis aberrations would require further measurement.

The T502 cutaway uses 88 primary turns, 5 auxiliary, 8 boost, 2 heater and 3,146 high-voltage turns in 11 sections. The turn ratios approximate the square roots of the modeled inductance ratios. The bobbin, insulation, terminal exits, heater helices, other board windings and 91-turn degaussing pack are reconstructions. The cutaway removes the potting to show these choices.

### Phosphor response

For the color comparisons the model takes the decay ranges in [Chakhovskoi et al., table I, p. 786](https://www.ece.ucdavis.edu/huntgroup/wp-content/uploads/sites/6/2015/10/15_JVST-B_Andrei_Phos_Select.pdf#page=2) as guidance. It interprets 200 µs red, 45 µs green and 35 µs blue as effective exponential time constants. The timing convention and single-exponential fit are assumptions. The exact mixture on this tube, its spectral power, aging and longer tails have not been measured. Early monochrome and neon modes have separate illustrative values.

In the instantaneous view, each neighboring row contributes a Gaussian spot weighted by exp(−age/τ) in linear light. Age accounts for line frequency, horizontal position, interlace, vertical blanking and the previous scan. The ordinary view integrates emitted energy over a revisit period, applies spot and mask coverage, and converts back to display values. The fragment shader reads a buffer of post-amplifier intensities. The [luminance measurements by García-Pérez and Peli](https://pelilab.partners.org/papers/monitor/artifacts_cathode.pdf) illustrate the need for instrument measurements on an actual display.

### Circuit and verification

The [ngspice deck](../scripts/crt/spice/chassis.cir) and [device models](../scripts/crt/spice/devices.lib) represent all 23 discrete transistors on 00-4147-04. They include the two chassis devices X01 and X04, 18 on the main board and three on the socket board. The bench couples the bridge, reservoir, regulator, line output stage, transformer secondaries, heater load, yoke branches, vertical stage, blanking, RGB amplifiers, beam loading and protection. It uses estimated Gummel–Poon model cards and lumped equivalents for some passive networks. The [HA11244 data sheet, pp. 218–219](https://www.pilianidis.gr/images/sync_products/03-HA11244/03-ha11244.pdf#page=2) provides a block diagram and timing. The sync chip's internal transistors remain unknown. Fixed locked clocks and behavioral sources stand in for its oscillator, retrace and parts of the vertical drive. This model cannot predict sync acquisition or every fault in a physical chassis.

| Experiment | Computed result |
| --- | --- |
| Test pulses, 18 ms | Mean B+ 119.43 V, video supply 180.80 V and EHT 24.00 kV over the final 16.5 ms. X01 peaks at 831.58 V. Heater RMS is 5.54 V in this model. |
| Ground the run pin | Over the last 0.5 ms of a 2 ms test, peak saddle current falls from 0.880 A to 0.0067 A. Heater drive falls from 5.51 to 0.025 V RMS. |
| Ground the red input | Red cathode swing falls from 91.53 V to 0.59 V. Green retains 84.35 V of its original 85.43 V swing. |
| Independent gray staircase | Each of 256 input levels repeats 28 times in a coupled transient. Median black and white endpoints are 181.18 and 95.31 V. |
| One sky, source frames 0–359 | 360 rasters from 355 distinct source images, 308,038,436 adaptive steps, 23,224,320 picture positions and 69,672,960 sampled cathode voltages. |

For each source frame ngspice integrates 40 blank lines and 224 active lines continuously, starting from the same warm initial conditions. Every 62.5 µs line has 384 sample periods at 6.144 MHz. The player uses 288 visible samples per line and reads the cathodes 76% into each sample. Consecutive solves do not carry component state across film frames. The 15-second recording plays at 24 fps. The browser streams 15 one-second blocks, checks the compressed bytes with SHA-256 where available, and retains up to three decoded blocks. A separate witness raster checks frame 90. A missing block pauses replay and offers a retry. All three films also have live input modes.

The native G07 and unscanned view read the centivolt RGB samples directly. In warm nominal operation the recorded mean B+ and EHT replace the interactive supply estimate. For other formats the player applies the nominal gun transfer to the same three cathode signals, crops in physical coordinates, then resamples and filters for the chosen scan. The early formats hold images at their slower rates. More scan lines cannot recover details outside the captured 288 × 224 aperture. The controls for the recorded input drive and cutoff stay locked across all eight formats.

For live playback the browser interpolates 19,866 ngspice DC points across input voltage, drive resistance and cutoff resistance. The neutral transfer uses the separate gray staircase. Power, thermal behavior, fault controls, scan and loading in the interactive path are reduced models. With the same input bytes and nominal optical settings, the live and recorded rasters differ by a mean absolute 2.64 red, 1.93 green and 1.88 blue code values out of 255 before the glass shader. This compares two calculations. Independent validation would require a physical chassis, measured transistor curves, a winding survey and photodiode traces.

## Reproduction and checks

Run from the repository root with npm dependencies installed. For browser tests and film capture, use Playwright with Chromium and WebKit installed. Set `PLAYWRIGHT_PATH` to its module directory if installed elsewhere. The film scripts and full recording check use FFmpeg. The player works from the production output or any ordinary static server that supports byte ranges and the right media types.

```sh
node scripts/crt/check.mjs
node scripts/crt/check-machines.mjs
npm run build
node scripts/crt/portable.mjs outputs/dao-crt/Seven-machines.html --machines
node scripts/crt/portable.mjs outputs/dao-crt/G07-Lab.html
node scripts/crt/portable.mjs outputs/dao-crt/Dawn-on-glass.html
# Serve dist/client on loopback port 49187 in another terminal.
node scripts/crt/machines-check.mjs
ENGINE=webkit node scripts/crt/machines-check.mjs
node scripts/crt/machines-check.mjs "file://$PWD/outputs/dao-crt/Seven-machines.html"
node scripts/crt/preview.cjs outputs/dao-crt/Seven-machines.html
node scripts/crt/machines-film.mjs outputs/dao-crt/seven
node scripts/crt/assemble-film.mjs outputs/dao-crt/seven
node scripts/crt/assemble-film.mjs outputs/dao-crt/seven --transistor
python3 scripts/crt/verify-films.py outputs/dao-crt/seven
node scripts/crt/browser.cjs http://127.0.0.1:49187/dao/crt/
ENGINE=webkit node scripts/crt/browser.cjs http://127.0.0.1:49187/dao/crt/
node scripts/crt/browser.cjs "file://$PWD/outputs/dao-crt/Dawn-on-glass.html"
node scripts/crt/preview.cjs outputs/dao-crt/Dawn-on-glass.html
node scripts/crt/film.cjs outputs/dao-crt/One-sky-SPICE.mp4 --solve
node scripts/crt/giza.cjs outputs/dao-crt/all-styles
node scripts/crt/film.cjs outputs/dao-crt/Dawn-at-Giza.mp4
node scripts/crt/film.cjs outputs/dao-crt/Through-the-eras.mp4 --timeline
```

Set `CRT_URL` for a different capture URL and `CRT_OUTPUT` for a separate test directory. The automated checks exercise the three films in all eight modes, scan parity, RGB isolation, supply protection and recovery, a directly adjusted trimmer, all fourteen camera views, probe search, assembly, exploded leads, a 390 × 844 viewport and gallery navigation. Geometry and contrast checks catch a blank camera even if its button works. A browser viewport is the extent of mobile testing.

The standalone file mounts its interface inside a shadow root so that a file viewer can apply its own styles and observe document changes without altering the player. The preview regression adds forced white host styles and a document observer that calls an element method on text nodes. It exercises Behind, Layer, seeking and background switching in a 501 × 863 viewport. The legacy page produces the reported error under this test. The revised artifact passes in Chromium and WebKit. This is a simulated preview host.

To regenerate electrical results use ngspice 47 with XSPICE filesource support, Python with NumPy, and FFmpeg. Set `NGSPICE` to a custom binary path if necessary. The sequence command uses private temporary directories and resumes completed samples for matching source and generator hashes. The 360-field solve is the expensive part. The recording check compares the decoded cathodes to the packer’s raw SHA-256 digest for every second. If the local solve receipt exists it also compares every decoded sample, source frame and supply value to the solver output. It checks scrubbing, cache eviction and wraparound. Generated browser assets are already checked in.

```sh
python3 scripts/crt/spice/run.py all
python3 scripts/crt/spice/calibrate.py
python3 scripts/crt/spice/junction.py
python3 scripts/crt/spice/perturb.py
python3 scripts/crt/spice/sequence.py --workers 6
python3 scripts/crt/spice/pack.py
node scripts/crt/check.mjs
```

The following optional regeneration commands replace checked-in assets. The January manual has SHA-256 `e1530e14e7a882ce373642c39dad0c6e9b3c5fd6e78277cdc9e8e333a08ef218`. The copper extractor needs Poppler, NumPy and OpenCV. The manual itself stays outside the site.

```sh
python3 scripts/crt/extract-copper.py /path/to/54-7294-01.pdf
node scripts/crt/record-dawn.cjs
```

When changing a film, regenerate its poster and VP9 WebM alternate in `public/dao/crt/media` before rebuilding the portable file. The three thumbnails and three fallback films are already included.
