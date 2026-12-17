/* Run from the project root with Playwright and ffmpeg. Read the existing
   Three Summits camera path at deterministic instants, with no overlay. */
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const { pathToFileURL } = require('node:url');
(async () => {
  const browser = await chromium.launch({
    channel: 'chromium',
    headless: true,
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 800, height: 500 },
    });
    await page.route('http**', (r) => r.abort());
    await page.goto(
      pathToFileURL('public/dao/drafts/paper/giza-dawn-03/index.html').href +
        '?still&air=morning',
    );
    const record = spawn(
      'ffmpeg',
      [
        '-loglevel',
        'error',
        '-y',
        '-f',
        'image2pipe',
        '-vcodec',
        'png',
        '-framerate',
        '24',
        '-i',
        '-',
        '-an',
        '-c:v',
        'libx264',
        '-pix_fmt',
        'yuv420p',
        '-crf',
        '18',
        '-movflags',
        '+faststart',
        'public/dao/crt/three-summits.mp4',
      ],
      { stdio: ['pipe', 'inherit', 'inherit'] },
    );
    const done = once(record, 'exit');
    try {
      for (let i = 0; i < 720; i++) {
        const result = await page.evaluate((i) => {
          const w = 640,
            h = 400;
          cam = spline((i / 720) * (route.length - 1));
          applyLimits(cam);
          updateAir();
          world.draw(
            w,
            h,
            cam.x,
            cam.y,
            ...projectHomotopy(cam, w, h),
            1,
            1,
            0,
          );
          const out = document.createElement('canvas');
          out.width = w;
          out.height = h;
          out
            .getContext('2d')
            .putImageData(
              new ImageData(
                new Uint8ClampedArray(
                  world.memory.buffer,
                  world.buffer(),
                  w * h * 4,
                ),
                w,
                h,
              ),
              0,
              0,
            );
          return out.toDataURL().split(',')[1];
        }, i);
        if (i % 120 === 0) console.log(i);
        if (!record.stdin.write(Buffer.from(result, 'base64')))
          await once(record.stdin, 'drain');
      }
    } finally {
      record.stdin.end();
    }
    if ((await done)[0]) throw Error('encoding failed');
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
