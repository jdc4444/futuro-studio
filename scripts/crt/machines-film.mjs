// Record the working mechanism and its own output at identical film times.
import { chromium } from './playwright.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { spawn, execFileSync } from 'node:child_process';
import { once } from 'node:events';
const out = process.argv[2] || 'outputs/dao-crt/seven';
const base = process.env.CRT_URL || 'http://127.0.0.1:49187/dao/crt/';
const names = [
  '01-Baird',
  '02-Takayanagi',
  '03-Marconiphone-702',
  '04-RCA-630TS',
  '05-RCA-CT100',
  '06-Electrohome-G07',
  '07-VGA',
];
const start = Number(process.argv[3] || 0),
  end = Number(process.argv[4] || 7),
  proof = process.argv.includes('--proof');
for (const d of ['Films', 'checks'])
  fs.mkdirSync(path.join(out, d), { recursive: true });
function encode(file) {
  const w = spawn(
    'ffmpeg',
    [
      '-y',
      '-nostdin',
      '-loglevel',
      'error',
      '-f',
      'image2pipe',
      '-vcodec',
      'mjpeg',
      '-framerate',
      '24',
      '-i',
      '-',
      '-an',
      '-c:v',
      'libx264',
      '-threads',
      '5',
      '-crf',
      '15',
      '-preset',
      'veryfast',
      '-vf',
      'scale=in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p',
      '-color_primaries',
      'bt709',
      '-colorspace',
      'bt709',
      '-color_trc',
      'bt709',
      '-movflags',
      '+faststart',
      file,
    ],
    { stdio: ['pipe', 'ignore', 'inherit'] },
  );
  return { w, exit: once(w, 'exit') };
}
(async () => {
  const browser = await chromium.launch({
    channel: 'chromium',
    args: ['--use-angle=metal'],
  });
  try {
    const p = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    p.on('console', (m) => {
      if (m.type() === 'error' && !m.text().includes('404'))
        errors.push(m.text().slice(0, 180));
    });
    await p.route('**/capture.html', (r) =>
      r.fulfill({
        contentType: 'text/html',
        body: '<style>@font-face{font-family:Raleway;src:url(../drafts/geometry/archive/why-not-four/raleway.woff2)}</style><canvas id="stage"></canvas><script src="../../motion/three.min.js"></script><script type="module">import {instrument} from "./seven.js";window.study=instrument(stage)</script>',
      }),
    );
    await p.goto(base + 'capture.html');
    await p.waitForFunction(() => window.study?.state);
    await p.evaluate(async () => {
      await document.fonts.load('600 42px Raleway');
      const g = document
        .createElement('canvas')
        .getContext('2d', { alpha: false });
      g.canvas.width = 1920;
      g.canvas.height = 1080;
      const cv = document.getElementById('stage');
      study.resize(1104, 936);
      const word = (
        s,
        x,
        y,
        size,
        color = '#eeeae1',
        align = 'left',
        f = 530,
      ) => {
        g.textAlign = align;
        g.fillStyle = color;
        g.font = f + ' ' + size + 'px Raleway';
        g.fillText(s, x, y);
      };
      const bg = g.createRadialGradient(780, 447, 80, 899, 604, 1180);
      bg.addColorStop(0, '#282d2d');
      bg.addColorStop(0.78, '#121515');
      bg.addColorStop(1, '#0c0e0e');
      window.printFrame = async (i) => {
        const s = study.state,
          m = study.current.m,
          id = s.id,
          t = i / 24;
        g.fillStyle = bg;
        g.fillRect(0, 0, 1920, 1080);
        const fraction = i / 359,
          angle = 2 * Math.PI * (fraction + 0.042);
        const behind = fraction > 0.17 && fraction < 0.817;
        s.view = behind ? 'Behind' : 'Machine';
        s.pitch =
          id === 2
            ? 0.065 + 0.135 * Math.sin(fraction * Math.PI)
            : 0.114 + 0.235 * Math.sin(fraction * Math.PI);
        s.yaw = angle;
        s.factor = id === 2 ? 1.095 : 1.15;
        await study.capture(t, id < 2 ? t / 48 : t);
        g.drawImage(cv, 10, 57, 1053, 892);
        s.view = 'Picture';
        s.yaw = 0;
        s.pitch = 0;
        s.factor = id === 0 ? 0.974 : id === 2 ? 0.6 : 1;
        if (!study.frame(t, t, false, true)) throw Error('Screen not ready');
        if (id === 0) g.drawImage(cv, 1051, 153, 826, 700);
        else if (id === 2)
          g.drawImage(cv, 124, 100, 856, 736, 1048, 155, 839, 721);
        else if (id === 1)
          g.drawImage(cv, 76, 85, 952, 780, 1048, 160, 839, 694);
        else g.drawImage(cv, 1048, 151, 839, 711);
        word('Dawn at Giza', 57, 70, 40);
        word('One sky', 353, 69, 26, '#b2b5b1');
        word(
          String(id + 1).padStart(2, '0') + '   /   07',
          1863,
          69,
          25,
          '#e4bb86',
          'right',
        );
        word(m.year, 54, 989, 39, '#e9c48e');
        word(m.name, 181, 989, 40);
        word(
          m.clock + (id < 2 ? '     /     shaft shown at 1⁄48 speed' : ''),
          56,
          1035,
          23,
          '#bfc1bc',
        );
        word(m.label, 1054, 988, 33);
        word(m.device, 1054, 1034, 23, '#bfc1bc');
        word(
          (i + 1).toString().padStart(3, '0') + '   /   360',
          1863,
          1034,
          21,
          '#c9b597',
          'right',
        );
        g.fillStyle = '#ffffff26';
        g.fillRect(56, 109, 1808, 1);
        g.fillRect(56, 928, 1808, 1);
        g.fillStyle = '#d9b47e';
        g.fillRect(56, 928, (1808 * (i + 1)) / 360, 2);
        return g.canvas.toDataURL('image/jpeg', 0.973).split(',')[1];
      };
    });
    for (let id = start; id < end; id++) {
      await p.evaluate((n) => study.select(n), id);
      const file = path.join(out, 'Films', names[id] + '.mp4');
      const encoder = proof ? null : encode(file);
      const indices = proof
        ? [103, 216]
        : Array.from({ length: 360 }, (_, i) => i);
      try {
        for (const i of indices) {
          const buf = Buffer.from(
            await p.evaluate((i) => printFrame(i), i),
            'base64',
          );
          if (errors.length) throw Error(errors.join(' / '));
          if ([0, 103, 216, 350, 359].includes(i))
            fs.writeFileSync(
              path.join(out, 'checks', names[id] + '-' + i + '.jpg'),
              buf,
            );
          if (encoder && !encoder.w.stdin.write(buf))
            await once(encoder.w.stdin, 'drain');
          if (i % 120 === 0) console.log(id, i);
        }
      } finally {
        if (encoder) {
          encoder.w.stdin.end();
          await encoder.exit;
        }
      }
      if (encoder && (await encoder.exit)[0] !== 0)
        throw Error('Encoding failed');
      console.log(names[id], 'done');
    }
    if (
      !proof &&
      end === 7 &&
      names.every((n) => fs.existsSync(path.join(out, 'Films', n + '.mp4')))
    ) {
      const list = path.join(out, 'checks', 'chapters.ffconcat'),
        meta = path.join(out, 'checks', 'movie.ffmetadata');
      fs.writeFileSync(
        list,
        'ffconcat version 1.0\n' +
          names.map((n) => "file '../Films/" + n + ".mp4'\n").join(''),
      );
      fs.writeFileSync(
        meta,
        ';FFMETADATA1\ntitle=Dawn at Giza · Seven machines\n' +
          names
            .map(
              (n, i) =>
                '[CHAPTER]\nTIMEBASE=1/1000\nSTART=' +
                15000 * i +
                '\nEND=' +
                15000 * (i + 1) +
                '\ntitle=' +
                n.slice(3).replaceAll('-', ' ') +
                '\n',
            )
            .join(''),
      );
      execFileSync('ffmpeg', [
        '-loglevel',
        'error',
        '-y',
        '-f',
        'concat',
        '-safe',
        '0',
        '-i',
        list,
        '-i',
        meta,
        '-map',
        '0:v',
        '-map_metadata',
        '1',
        '-map_chapters',
        '1',
        '-c:v',
        'copy',
        '-movflags',
        '+faststart',
        path.join(out, 'Dawn-at-Giza-Seven-machines.mp4'),
      ]);
    }
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
