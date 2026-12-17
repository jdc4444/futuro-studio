// Capture from the actual study at deterministic source timestamps.
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const { once } = require('node:events'),
  { spawn } = require('node:child_process'),
  fs = require('node:fs');
const out = process.argv[2] || 'outputs/dao-crt/Dawn.mp4';
const timeline = process.argv.includes('--timeline');
fs.mkdirSync('outputs/dao-crt', { recursive: true });
const solved = process.argv.includes('--solve');
const hook = `
const solvedFilm=${solved};
const historyFilm=${timeline};
let plate=document.createElement('canvas');plate.width=1280;plate.height=832;
const ink=plate.getContext('2d');
const waitFrame=()=>new Promise(r=>requestAnimationFrame(r));
window.exposeStudyFrame=async function(i){
 const sec=i/24;
 const scene=solvedFilm?9:historyFilm?0:sec<6?0:sec<23?1:2;
 const shot=historyFilm?1:sec<6?0:sec<8?1:sec<10?2:sec<12?3:sec<18?4:sec<20?5:sec<23?6:7;
 const era=solvedFilm?5:historyFilm?Math.floor(sec/4):[5,1,2,5,5,5,5,5][shot];
 if(sceneId!==scene){filmSource(scene);while(pending)await waitFrame()}
 const rate=Math.min(24,modes[era].hz/modes[era].fields);
 const tm=historyFilm?1.85+Math.floor(sec%4*rate)/rate:scene===0?sec+1.45:scene===1?(sec-6+2.5)%15:(sec-23)*.92+.85;
 if(solvedFilm){
   await loadSequence(i);
   if(reference.length!==360||!selectCapture(i))throw Error('Incomplete Giza capture');
   movieTime=i/24;
 }
 else if(Math.abs(tm-film.currentTime)>.0001){await new Promise(resolve=>{film.addEventListener('seeked',resolve,{once:true});film.currentTime=tm})}
 if(crt.m.id!==era)mode(era);
 const coil=!historyFilm&&!solvedFilm&&sec>=16.5&&sec<18;
 const magnet=!historyFilm&&!solvedFilm&&sec>=18&&sec<19.25;
 const v=solvedFilm?1:coil?10:magnet?12:shot===5?4:shot===6?3:0;
 if(view!==v)setView(v,true);
 let yaw=.32,pitch=.105,d=880,c=V(0,0,-91);
 if(shot===0){yaw=.53-sec*.084;pitch=.177-sec*.026;d=956-43*sec}
 if(shot>0&&shot<4){d=621;pitch=.02;yaw=.02;c=V(0,0,0)}
 if(shot===4){
  const t=(sec-12)/6,k=t*t*(3-2*t);
  yaw=.02+3.8*k;pitch=.02+.38*Math.sin(k*2.06);
  d=621+470*Math.sin(k*1.93);c=V(0,-21*k,-195*k);
 }
 if(shot===5){d=435;pitch=1.17+.12*(sec-18);yaw=Math.PI+.12-.1*(sec-18);c=V(0,-140,-214)}
 if(shot===6){yaw=1.31-.135*(sec-20);pitch=.2;d=825;c=V(0,-43,-159)}
 if(shot===7){let k=(sec-23)/7;yaw=-.395+.44*k;pitch=.115-.095*k;d=885-241*k;c=V(0,-7,-68*(1-k))}
 if(coil){yaw=2.17+.37*(sec-16.5);pitch=.42;d=334-21*(sec-16.5);c=V(0,0,-221)}
 if(magnet){yaw=.63-.31*(sec-18);pitch=.325;d=153;c=V(-116.144,-132,-249.6);model.peel(sec<18.42?0:sec<18.83?1:2)}
 if(solvedFilm){yaw=0;pitch=0;d=644;c=V(0,0,0)}
 if(historyFilm){yaw=0;pitch=0;d=657;c=V(0,0,0)}
 camera.clearViewOffset();camera.fov=34;camera.aspect=1280/832;camera.updateProjectionMatrix();
 camera.position.set(d*Math.sin(yaw)*Math.cos(pitch),d*Math.sin(pitch),d*Math.cos(yaw)*Math.cos(pitch)).add(c);camera.lookAt(c);
 if(!sample())throw Error('No frame');
 sim=sec;
 const a=crt; a.state(1/24,reference);a.process(scanInput,sec,1/24,true);
 const sc=sweep(a.m,((i%72)+.36)/a.m.lineHz+(shot===6&&!solvedFilm?31/a.m.lineHz:0),a.controls);
 surface.update(a,sc,shot===6&&!solvedFilm,sec,true,1);model.update(a,sc,sec,shot===6&&!solvedFilm);
 room.update(a,v,0,1,1);renderer.render(root.parent,camera);
 let sky=ink.createRadialGradient(640,345,95,640,405,750);sky.addColorStop(0,'#26292a');sky.addColorStop(1,'#0a0b0c');
 ink.fillStyle=sky;ink.fillRect(0,0,1280,832);ink.drawImage(cv,0,0);
 ink.fillStyle='#ece7dc';ink.font='600 19px Raleway';ink.textAlign='left';
 ink.fillText(solvedFilm?'One sky    /    23 discrete transistors':historyFilm?'Dawn at Giza    /    One sky':'Dao    /    Cathode ray tube',36,41);
 ink.fillStyle='#d9bea1';ink.font='600 15px Raleway';ink.textAlign='right';
 ink.fillText(solvedFilm?'Electrohome G07    /    16 kHz RGB':coil?'DY01    ·    260 field turns':magnet?'T502    ·    Winding reconstruction':historyFilm?['Baird    ·    30 vertical scans    /    12½ fps','Takayanagi    ·    40 lines    /    experimental CRT','1936    ·    405 lines    /    50 fields','1941    ·    525 lines    /    monochrome','1953    ·    525 lines    /    color','1982    ·    Electrohome G07    /    224 active lines','480p    ·    Progressive RGB','Source    ·    24 fps'][era]:['Dawn at Giza    ·    One sky','40 lines    ·    The mirage','405 lines    ·    The mirage','G07 RGB    ·    The mirage','Deflection yoke and flyback','SU-1133A    ·    Main board','Three beams    ·    Slow sweep','Dawn at Giza    ·    Three summits'][shot],1243,41);
 return plate.toDataURL('image/jpeg',.953).split(',')[1]
}
`;
(async () => {
  const b = await chromium.launch({
    channel: 'chromium',
    args: ['--use-angle=metal'],
  });
  try {
    const p = await b.newPage({
      viewport: { width: 1280, height: 832 },
      reducedMotion: 'reduce',
    });
    p.on('pageerror', (e) => console.log(e.message));
    await p.route('**/player.js', async (route) => {
      const orig = await route.fetch();
      await route.fulfill({
        response: orig,
        body:
          (await orig.text()).replaceAll(
            'requestAnimationFrame(tick)',
            'void 0',
          ) +
          '\nrenderer.setSize(1280,832,false);\n' +
          hook,
      });
    });
    await p.goto(
      (process.env.CRT_URL || 'http://127.0.0.1:49187/dao/crt/') +
        '?paused&film=0',
    );
    await p.waitForFunction(() => window.crtStudy?.state.ready);
    await p.evaluate(() => document.fonts.ready);
    const proc = spawn(
      'ffmpeg',
      [
        '-loglevel',
        'error',
        '-y',
        '-f',
        'image2pipe',
        '-framerate',
        '24',
        '-vcodec',
        'mjpeg',
        '-i',
        '-',
        '-an',
        '-c:v',
        'libx264',
        '-threads',
        '5',
        '-crf',
        '16',
        '-vf',
        'scale=in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p',
        '-colorspace',
        'bt709',
        '-color_trc',
        'bt709',
        '-color_primaries',
        'bt709',
        '-movflags',
        '+faststart',
        out,
      ],
      { stdio: ['pipe', 'inherit', 'inherit'] },
    );
    const done = once(proc, 'exit');
    try {
      for (let i = 0; i < (solved ? 360 : timeline ? 768 : 720); i++) {
        const result = Buffer.from(
          await p.evaluate((n) => exposeStudyFrame(n), i),
          'base64',
        );
        if (!proc.stdin.write(result)) await once(proc.stdin, 'drain');
        if (i % (timeline ? 96 : 72) === 0) {
          console.log(i);
          fs.writeFileSync(
            'outputs/dao-crt/' +
              (solved ? 'solve-' : timeline ? 'timeline-' : 'export-') +
              i +
              '.jpg',
            result,
          );
        }
      }
    } finally {
      proc.stdin.end();
    }
    if ((await done)[0]) throw Error('Failed to encode film');
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
