// Counts are addresses in this study. The numbers 41 and 42 are book positions.
const frames = Array(257).fill(2);
Object.assign(frames, {0:20,1:12,2:9,3:9,34:12,35:69,48:12,49:76,63:22,64:33,127:12,128:16,254:21,255:164,256:135});
const starts = [0];
for (const length of frames) starts.push(starts.at(-1) + length);
const smooth = t => { t=Math.max(0,Math.min(1,t)); return t*t*(3-2*t); };
const mix = (a,b,t) => a+(b-a)*t;

export function readingCaption(a,showHeading=true){
  const n=a.turn, frame=a.turnPhase*frames[n];
  const coda=n===256&&frame>=38;
  if(showHeading)a.label([0,.96,0],coda?'Dao De Jing':n<64?'Yìjīng':'Ifá');
  if(n===35||n===49)a.caption((n===35?'41 · Decrease, line 5':'42 · Increase, line 2')+'\n十朋之龜\nA tortoise worth ten peng.');
  if(n===255)a.caption(frame<104?'Èjì Ogbè · prayer\nSave the members of the Fold from disgrace, Ifa.':'Èjì Ogbè · response\nÀṣẹ\nSo may it be.');
  if(n===256)a.caption(coda?'42 · qì\n沖氣以為和\nThrough the mingling of breath, they make harmony.':'One at the next place.');
}

export const voiced = {
  id:'ase-qi', title:'Àṣẹ / Qì · The voiced figure', group:'Ifá and Yìjīng',
  period:257, startPaused:true, previewTurn:0, planar:true, style:'3d',
  source:'Abosede Emanuel · Odun-Ifa, pp. 326–327',
  sourceUrl:'https://www.si.edu/object/odun-ifa-ifa-festival-abosede-emanuel%3Asiris_sil_679201',
  details:'A binary count visits Decrease 5 and Increase 2. Their tortoise phrase follows the same broken line under reversal. At 255, eight single marks form Èjì Ogbè. The figure stays still for the prayer and response recorded by Abosede Emanuel. The original recording uses two synthetic voices. Counting supplies the addresses. The Dao De Jing 42 quotation at the carry is our reading.',
  narration:[
    {id:'original',label:'Original voices',src:'/dao/audio/ase-qi.m4a'},
    {id:'olivia',label:'Olivia Baker',src:'/dao/audio/ase-qi-olivia.m4a'},
    {id:'michaela',label:'Michaela',src:'/dao/audio/ase-qi-michaela.m4a'},
    {id:'clear-a',label:'Clear A',src:'/dao/audio/ase-qi-clear-a.m4a'},
  ],
  turnDuration: n=>frames[n]*1000/24,
  secondsAt:(n,phase)=>(starts[n]+phase*frames[n])/24,
  wordAt:n=>n.toString(2).padStart(n<64?6:8,'0'),
  draw(a){
    const n=a.turn, frame=a.turnPhase*frames[n];
    const layout=n<64?0:n===64&&a.flag('interpolate')?smooth(frame/24):1;
    for(let i=0;i<(n<64?6:8);i++){
      const bit=a.bit(n,i), x=mix(0,i<4?.32:-.32,layout);
      const y=mix((i-2.5)*.24,.46-(i%4)*.30,layout);
      const at=[x,y,0], width=.55*(1-layout), gap=bit?0:Math.min(width,.09);
      if(width>gap){
        a.line([x-width,y,0],[x-gap,y,0],null,2);
        a.line([x+gap,y,0],[x+width,y,0],null,2);
      }
      if(layout){
        for(const delta of bit?[0]:[-.058,.058]){
          const dx=x+layout*delta;
          a.line([dx,y-.085*layout,0],[dx,y+.085*layout,0],null,2);
        }
      }
      a.dot(at,Math.max(2,a.scale*mix(.061,.041,layout)),null,Boolean(bit));
      if(a.flag('trails')&&((n===35&&i===4)||(n===49&&i===1)))a.ring(at,.099);
    }
    if(n===256)a.dot([0,0,.04],a.scale*.13);
    readingCaption(a);
  }
};

