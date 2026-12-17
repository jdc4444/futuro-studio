// Capture the same curved screen geometry, scan conversions and shader as the
// instrument. Each frame number is read from the coupled cathode recording.
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const fs = require('node:fs'),
  path = require('node:path');
const { spawn, execFileSync } = require('node:child_process'),
  { once } = require('node:events');
const dir = process.argv[2] || 'outputs/dao-crt/all-styles';
const preview = process.argv.includes('--preview');
const names = [
  '01-Baird-30',
  '02-Takayanagi-40',
  '03-405i',
  '04-525i-mono',
  '05-525i-color',
  '06-G07',
  '07-480p',
  '08-Unscanned',
  'Giza-in-eight-styles',
];
const streams = [];
fs.mkdirSync(path.join(dir, 'Styles'), { recursive: true });
fs.mkdirSync(path.join(dir, 'checks'), { recursive: true });
const hook = `
const styles=[
 ['1920s','Baird · 30 vertical scans'],['1920s','Takayanagi · 40 lines'],
 ['1936','405 lines · interlaced'],['1941','525 lines · monochrome'],
 ['1953','525 lines · color'],['1982','Electrohome G07 · RGB'],
 ['480p','Progressive RGB'],['24 fps','Unscanned signal']
];
const group=new T.Scene();
const lens=new T.PerspectiveCamera(32,4/3,.5,1600);
lens.position.z=526;
const sets=modes.map(m=>{
 const a=new Chassis(),surface=glass();
 a.capture=cathodes;a.setMode(m.id);a.state(.0165);surface.bind(a);
 return {a,surface,last:-1};
});
const face=new T.Mesh(root.getObjectByName('Screen').geometry,sets[0].surface.material);
group.add(face);
const canvas=(w,h)=>{let c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d',{alpha:false})};
const single=canvas(1440,1152),grid=canvas(2880,1620);
const jpg=c=>c.canvas.toDataURL('image/jpeg',.975).split(',')[1];
function lettering(g,x,y,i,size){
  g.font='600 '+size+'px Raleway';g.textAlign='left';
  g.fillStyle='#edc994';g.fillText(styles[i][0],x,y);
  const p=g.measureText(styles[i][0]).width;
  g.fillStyle='#e7e6df';g.fillText(styles[i][1],x+p+size*.84,y);
}
function backdrop(g){
 const fill=g.createRadialGradient(1340,650,100,1440,790,1730);
 fill.addColorStop(0,'#232728');fill.addColorStop(1,'#0c0e10');
 g.fillStyle=fill;g.fillRect(0,0,2880,1620);
 g.textAlign='left';g.font='550 49px Raleway';g.fillStyle='#f6f2ec';g.fillText('Dawn at Giza',70,81);
 g.fillStyle='#c1b19b';g.font='600 26px Raleway';g.textAlign='right';
 g.fillText('One sky     /     23 discrete transistors     /     Eight displays',2810,77);
 g.fillStyle='#ffffff26';g.fillRect(70,112,2740,1);
}
window.exposeGiza=async function(i,proof){
 if(!proof&&reference.length!==360)throw Error('Incomplete solve');
 await loadSequence(i);
 if(!selectCapture(i)||reference.index!==i)throw Error('Wrong capture: '+i);
 const t=i/24,frames=[];backdrop(grid);
 for(let j=0;j<8;j++){
   const set=sets[j],{a,surface}=set,m=a.m;
   const stamp=Math.floor(t*Math.min(24,m.hz/m.fields)+1e-6);
   const dirty=set.last!==stamp;
   if(dirty){
     a.state(1/24,reference);
     const input=scanSignal(m,cathodes,i);
     a.process(input,t,1/24,true);set.last=stamp;
   }
   surface.update(a,sweep(m,t,a.controls),false,t,dirty,1);
   face.material=surface.material;
   lens.clearViewOffset();lens.updateProjectionMatrix();
   renderer.setViewport(0,0,1440,1080);
   renderer.render(group,lens);
   const x=70+(j%4)*696, y=142+(j>3?715:0);
   single.fillStyle='#111315';single.fillRect(0,0,1440,1152);single.drawImage(cv,0,0);
   lettering(single,32,1121,j,27);
   single.textAlign='right';single.fillStyle='#a8a9a9';single.font='550 24px Raleway';single.fillText('Dawn at Giza    /    One sky',1408,1121);
   frames.push(proof&&j!==5?'':jpg(single));
   grid.imageSmoothingQuality='high';grid.drawImage(cv,x,y,652,489);
   // Read a narrow 12× detail directly from the shader. It is resolved at
   // the new footprint, so the phosphor pattern is not a scaled thumbnail.
   const dw=652,dh=84,full=dw*12;
   lens.setViewOffset(full,full*.75,full*.38-dw/2,full*.75*.465-dh/2,dw,dh);
   renderer.setViewport(0,0,dw,dh);renderer.render(group,lens);
   grid.drawImage(cv,0,1080-dh,dw,dh,x,y+507,dw,dh);
   lettering(grid,x+4,y+638,j,28);
 }
 grid.fillStyle='#ffffff26';grid.fillRect(70,1541,2740,1);
 grid.font='550 24px Raleway';grid.fillStyle='#b8b9b6';grid.textAlign='left';
 grid.fillText('Detail strips     /     12× at the same point on the glass',70,1590);
 grid.textAlign='right';grid.fillStyle='#edc994';grid.fillText('G07 cathode capture      '+String(i+1).padStart(3,'0')+'   /   360',2810,1590);
 frames.push(jpg(grid));return frames;
}
`;
function writer(name, idx) {
  const file = path.join(dir, idx === 8 ? '' : 'Styles', name + '.mp4');
  const child = spawn(
    'ffmpeg',
    [
      '-nostdin',
      '-loglevel',
      'error',
      '-y',
      '-threads',
      '1',
      '-f',
      'image2pipe',
      '-framerate',
      '24',
      '-vcodec',
      'mjpeg',
      '-i',
      '-',
      '-an',
      '-vf',
      'scale=in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p',
      '-c:v',
      'libx264',
      '-preset',
      'veryfast',
      '-threads',
      idx === 8 ? '4' : '2',
      '-crf',
      '15',
      '-colorspace',
      'bt709',
      '-color_primaries',
      'bt709',
      '-color_trc',
      'bt709',
      '-movflags',
      '+faststart',
      file,
    ],
    { stdio: ['pipe', 'inherit', 'inherit'] },
  );
  return { child, done: once(child, 'exit') };
}
(async () => {
  const b = await chromium.launch({
    channel: 'chromium',
    args: ['--use-angle=metal'],
  });
  try {
    const p = await b.newPage({
      viewport: { width: 1440, height: 1080 },
      reducedMotion: 'reduce',
    });
    const errors = [];
    p.on('pageerror', (e) => {
      errors.push(e.message);
      console.error(e.message);
    });
    await p.route('**/player.js', async (route) => {
      const orig = await route.fetch();
      await route.fulfill({
        response: orig,
        body:
          (await orig.text()).replaceAll(
            'requestAnimationFrame(tick)',
            'void 0',
          ) +
          '\nrenderer.setSize(1440,1080,false);\n' +
          hook,
      });
    });
    await p.goto(
      (process.env.CRT_URL || 'http://127.0.0.1:49187/dao/crt/') +
        '?paused&film=9',
    );
    await p.waitForFunction(() => !!window.exposeGiza);
    await p.evaluate(async () => {
      await document.fonts.load('600 27px Raleway');
      await document.fonts.ready;
    });
    if (!preview) streams.push(...names.map(writer));
    const indices = preview ? [90] : Array.from({ length: 360 }, (_, i) => i);
    for (const i of indices) {
      const rows = await p.evaluate(
        ([i, test]) => exposeGiza(i, test),
        [i, preview],
      );
      if (errors.length || rows.length !== 9) throw Error('Rendering failed');
      await Promise.all(
        rows.map(async (data, n) => {
          if (!data) return;
          const frame = Buffer.from(data, 'base64');
          if (frame.length < 2048) throw Error('Empty screen');
          if ([0, 90, 180, 270, 359].includes(i) && (n === 8 || n === 5))
            fs.writeFileSync(
              path.join(dir, 'checks', names[n] + '-' + i + '.jpg'),
              frame,
            );
          if (!preview && !streams[n].child.stdin.write(frame))
            await once(streams[n].child.stdin, 'drain');
        }),
      );
      if (i % 24 === 0 || preview) console.log('frame', i);
    }
  } finally {
    for (const w of streams) w.child.stdin.end();
    await b.close();
    for (const w of streams)
      if ((await w.done)[0] !== 0) throw Error('Encoder failed');
  }
  if (!preview) {
    const films = names.slice(0, 8);
    const chapters = [
      'Baird · 30 vertical scans',
      'Takayanagi · 40 lines',
      '405 lines · interlaced',
      '525 lines · monochrome',
      '525 lines · color',
      'Electrohome G07 · RGB',
      'Progressive RGB · 480p',
      'Unscanned signal',
    ];
    const list = path.join(dir, 'checks', 'styles.ffconcat');
    const meta = path.join(dir, 'checks', 'chapters.ffmetadata');
    fs.writeFileSync(
      list,
      'ffconcat version 1.0\n' +
        films.map((name) => "file '../Styles/" + name + ".mp4'\n").join(''),
    );
    fs.writeFileSync(
      meta,
      ';FFMETADATA1\ntitle=Dawn at Giza · One sky through the eras\n' +
        chapters
          .map(
            (name, i) =>
              '[CHAPTER]\nTIMEBASE=1/1000\nSTART=' +
              15000 * i +
              '\nEND=' +
              15000 * (i + 1) +
              '\ntitle=' +
              name +
              '\n',
          )
          .join(''),
    );
    execFileSync('ffmpeg', [
      '-nostdin',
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
      path.join(dir, 'Giza-through-the-eras.mp4'),
    ]);
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
