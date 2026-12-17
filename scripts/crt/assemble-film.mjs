import { chromium } from './playwright.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { spawn, execFileSync } from 'node:child_process';
import { once } from 'node:events';
import { transistorFilm } from './transistor-film.mjs';
const transistor = process.argv.includes('--transistor');
const stem = transistor ? 'transistor' : 'assembly';
const base = process.env.CRT_URL || 'http://127.0.0.1:49187/dao/crt/';
const out = process.argv[2] || 'outputs/dao-crt/seven',
  audit = path.join(out, 'checks');
fs.mkdirSync(audit, { recursive: true });
(async () => {
  const b = await chromium.launch({
    channel: 'chromium',
    args: ['--use-angle=metal'],
  });
  const src = path.join(audit, stem + '-silent.mp4');
  const proc = spawn(
    'ffmpeg',
    [
      '-nostdin',
      '-v',
      'error',
      '-y',
      '-f',
      'image2pipe',
      '-vcodec',
      'mjpeg',
      '-framerate',
      '24',
      '-i',
      '-',
      '-an',
      '-vf',
      'scale=in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p',
      '-c:v',
      'libx264',
      '-threads',
      '5',
      '-crf',
      '16',
      '-preset',
      'veryfast',
      '-colorspace',
      'bt709',
      '-color_primaries',
      'bt709',
      '-color_trc',
      'bt709',
      src,
    ],
    { stdio: ['pipe', 'ignore', 'inherit'] },
  );
  const done = once(proc, 'exit');
  let frames = 0,
    chapters = [];
  try {
    const p = await b.newPage({ viewport: { width: 1440, height: 960 } });
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    p.on('console', (m) => {
      if (m.type() === 'error' && !/404/.test(m.text()))
        errors.push(m.text().slice(0, 160));
    });
    await p.route('**/capture.html', (r) =>
      r.fulfill({
        contentType: 'text/html',
        body: '<style>@font-face{font-family:Raleway;src:url(../drafts/geometry/archive/why-not-four/raleway.woff2)}</style><canvas id="stage"></canvas><script src="../../motion/three.min.js"></script><script type="module">import {instrument} from "./seven.js";window.study=instrument(stage);study.resize(1280,814);</script>',
      }),
    );
    await p.goto(base + 'capture.html');
    await p.waitForFunction(() => window.study?.state);
    if (transistor) {
      chapters = await transistorFilm(p, async (bytes, i) => {
        if (errors.length) throw Error(errors.join(' / '));
        if ([76, 209, 261, 370, 439, 497, 514, 580, 720, 863].includes(i))
          fs.writeFileSync(path.join(audit, 'x102-' + i + '.jpg'), bytes);
        if (!proc.stdin.write(bytes)) await once(proc.stdin, 'drain');
        frames++;
      });
    } else {
      await p.evaluate(async () => {
        await document.fonts.load('600 30px Raleway');
        const g = document
          .createElement('canvas')
          .getContext('2d', { alpha: false });
        g.canvas.width = 1440;
        g.canvas.height = 960;
        const bg = g.createRadialGradient(725, 411, 80, 698, 448, 908);
        bg.addColorStop(0, '#292e2d');
        bg.addColorStop(1, '#0b0d0e');
        window.setup = async (id, inner) => {
          study.select(id, inner ? 'Inside' : 'Machine');
          await study.render(6.5);
          const m = study.current.m;
          return { name: m.name, inner, n: study.selection.rows.length };
        };
        const word = (t, x, y, size, color = '#efeee8', side = 'left') => {
          g.font = '550 ' + size + 'px Raleway';
          g.fillStyle = color;
          g.textAlign = side;
          g.fillText(t, x, y);
        };
        window.buildFrame = (i, hold) => {
          const s = study.state,
            m = study.current.m,
            total = study.selection.rows.length,
            inner = study.sub;
          const n = Math.min(i, total),
            u = n / total;
          const row = study.selection.rows[Math.max(0, n - 1)];
          s.part = n;
          s.spread = inner && hold >= 16 ? 1 : 0;
          s.yaw = inner
            ? (m.id === 1 ? 1.29 : 0.29) + u * 0.49
            : (m.id === 2 ? 0.05 : 0.24) +
              (m.id < 2 && m.id !== 1 ? 1.68 : 1.2) * Math.PI * (1 - u);
          s.pitch = inner
            ? 0.28
            : m.id === 2
              ? 0.16
              : 0.21 + 0.27 * Math.sin(u * Math.PI);
          s.factor = inner ? 1.04 : 1.12;
          if (m.id >= 2 && m.id <= 4 && !inner)
            s.yaw = u < 0.7 ? 2.78 + u * 1.94 : 4.138 + (u - 0.7) * 8.08;
          if (!study.frame(6.5, 6.5 + hold / 480, true))
            throw Error('Missing frame');
          g.fillStyle = bg;
          g.fillRect(0, 0, 1440, 960);
          g.drawImage(document.getElementById('stage'), 80, 49);
          word(m.year, 45, 57, 35, '#edc994');
          word(m.name, 155, 57, 35);
          word(
            inner
              ? 'Inside     /     ' +
                  [
                    'Neon lamp',
                    'Braun tube',
                    'Valve',
                    'Valve',
                    'Valve',
                    'NPN transistor',
                    'NPN transistor',
                  ][m.id]
              : 'Seven machines     /     Assembly',
            1395,
            55,
            23,
            '#c9c8c2',
            'right',
          );
          g.fillStyle = '#ffffff23';
          g.fillRect(45, 855, 1350, 2);
          g.fillStyle = '#d3ad78';
          g.fillRect(45, 855, 1350 * u, 2);
          word(row.chapter, 45, 903, 25, '#dfbd8b');
          word(
            hold > 0
              ? inner
                ? s.spread
                  ? 'Layer separation'
                  : 'Device assembled'
                : 'One sky   ·   power on'
              : row.name,
            45,
            937,
            22,
          );
          word(n + '   /   ' + total, 1395, 927, 26, '#d8d4cf', 'right');
          return g.canvas.toDataURL('image/jpeg', 0.94).split(',')[1];
        };
      });
      for (let id = 0; id < 7; id++)
        for (const inner of [false, true]) {
          const row = await p.evaluate(
            ([i, detail]) => setup(i, detail),
            [id, inner],
          );
          row.start = frames;
          const n = row.n;
          for (let i = 1; i <= n + 35; i++) {
            const bytes = Buffer.from(
              await p.evaluate(
                ([idx, hold]) => buildFrame(idx, hold),
                [i, Math.max(0, i - n)],
              ),
              'base64',
            );
            if (errors.length) throw Error(errors.join(' / '));
            if (i === Math.floor(n / 2) || i === n + 29)
              fs.writeFileSync(
                path.join(
                  audit,
                  'build-' + id + '-' + Number(inner) + '-' + i + '.jpg',
                ),
                bytes,
              );
            const repeat =
              i > n ? 1 : inner ? 5 : Math.max(1, Math.round(162 / n));
            for (let j = 0; j < repeat; j++) {
              if (!proc.stdin.write(bytes)) await once(proc.stdin, 'drain');
              frames++;
            }
          }
          row.end = frames;
          chapters.push(row);
          console.log(row.name, row.inner, row.n, frames);
        }
    }
  } finally {
    proc.stdin.end();
    await b.close();
    await done;
  }
  if ((await done)[0]) throw Error('Encoder failed');
  const meta = path.join(audit, stem + '.ffmetadata');
  fs.writeFileSync(
    meta,
    ';FFMETADATA1\ntitle=' +
      (transistor
        ? 'Inside a transistor · X102'
        : 'Seven machines · Assembly') +
      '\n' +
      chapters
        .map(
          (r) =>
            '[CHAPTER]\nTIMEBASE=1/24\nSTART=' +
            r.start +
            '\nEND=' +
            r.end +
            '\ntitle=' +
            r.name +
            (transistor ? '' : r.inner ? ' · device' : ' · assembly') +
            '\n',
        )
        .join(''),
  );
  execFileSync('ffmpeg', [
    '-loglevel',
    'error',
    '-nostdin',
    '-y',
    '-i',
    src,
    '-i',
    meta,
    '-map',
    '0:v',
    '-map_metadata',
    '1',
    '-map_chapters',
    '1',
    '-c',
    'copy',
    '-movflags',
    '+faststart',
    path.join(
      out,
      transistor ? 'Inside-a-transistor.mp4' : 'Seven-machines-Assembly.mp4',
    ),
  ]);
  fs.writeFileSync(
    path.join(audit, stem + '.json'),
    JSON.stringify({ frames, chapters }, null, 2),
  );
  fs.unlinkSync(src);
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
