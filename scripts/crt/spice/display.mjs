// Rebuild the lightweight streaming copy of the G07 emission, before the
// screen shader. Reuse the runtime decoder, hash checks and gun curve.
import { readFile } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { gun } from '../../../public/dao/crt/amplifier.js';
import {
  cathodes,
  loadSequence,
  selectCapture,
  reference,
} from '../../../public/dao/crt/reference.js';

const root = new URL('../../../public/dao/crt/', import.meta.url);
globalThis.fetch = async (file) =>
  new Response(await readFile(new URL(file, root)));
const encoder = spawn(
  'ffmpeg',
  [
    '-loglevel',
    'error',
    '-y',
    '-f',
    'rawvideo',
    '-pixel_format',
    'rgb24',
    '-video_size',
    '288x224',
    '-framerate',
    String(reference.fps),
    '-i',
    '-',
    '-pix_fmt',
    'yuv420p',
    '-c:v',
    'libx264',
    '-crf',
    '13',
    '-movflags',
    '+faststart',
    '-preset',
    'medium',
    'public/dao/crt/media/g07-display.mp4',
  ],
  { stdio: ['pipe', 'inherit', 'inherit'] },
);
const done = once(encoder, 'close');
const nominal = { gamma: 2.25, cut: 0 };
for (let i = 0; i < reference.length; i++) {
  await loadSequence(i);
  if (!selectCapture(i)) throw new Error('Missing field ' + i);
  const lut = Uint8Array.from({ length: 20001 }, (_, k) =>
    gun(k * 0.01, nominal, reference.hv / 24000),
  );
  const rgb = Buffer.alloc(cathodes.length);
  for (let j = 0; j < rgb.length; j++) rgb[j] = lut[cathodes[j]];
  if (!encoder.stdin.write(rgb)) await once(encoder.stdin, 'drain');
}
encoder.stdin.end();
if ((await done)[0] !== 0) throw new Error('Encoding failed');
