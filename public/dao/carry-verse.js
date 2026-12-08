// Times measured against the four phrases in the Julia (London) Mandarin take.
// The counter advances at the onset of 一, 二, 三 and 萬物 respectively.
const phrases=[
  {zh:'道生一。',en:'The Dao gives rise to one.',start:0,turn:1.12},
  {zh:'一生二。',en:'One gives rise to two.',start:1.52,turn:2.72},
  {zh:'二生三。',en:'Two gives rise to three.',start:3.44,turn:4.00},
  {zh:'三生萬物。',en:'Three gives rise to all things.',start:4.40,turn:5.04}
];
export function createCarryVerse(section,onFailure){
  const zh=section.querySelector('[lang]'),en=section.querySelector('.verse-en');
  const listen=section.querySelector('button');
  let audio=null,following=false,resumeTurn=null,attempt=0;
  function indexAt(time){
    return phrases.reduce((index,p,i)=>p.start<=time?i:index,0);
  }
  function position(){
    return phrases.filter(p=>p.turn<=audio.currentTime).length;
  }
  return {
    get following(){return following},
    get ended(){return audio?.ended},
    position,
    elapsedSinceTurn(){
      const n=position();
      return 1000*(audio.currentTime-(n?phrases[n-1].turn:0));
    },
    start(value){
      const resume=resumeTurn===value && audio && !audio.ended;
      if(!resume && value>=4n)return;
      audio??=new Audio('/dao/audio/dao42-opening-zh.wav');
      if(!resume)audio.currentTime=phrases[Number(value)].start;
      following=true;
      listen.textContent='Replay in Mandarin';
      const ticket=++attempt;
      function failed(){
        if(ticket!==attempt)return;
        onFailure();listen.textContent='Retry Mandarin audio';
      }
      audio.onerror=failed;
      audio.play().catch(failed);
    },
    pause(){
      ++attempt;
      if(following && audio){resumeTurn=BigInt(position());audio.pause()}
      following=false;
    },
    forget(){resumeTurn=null},
    render(visible,value){
      section.hidden=!visible;
      if(!visible)return;
      const i=following || (audio && resumeTurn===value)
        ?indexAt(audio.currentTime):Number(value<4n?value:3n);
      if(section.dataset.phrase!==String(i)){
        section.dataset.phrase=i;zh.textContent=phrases[i].zh;en.textContent=phrases[i].en;
      }
    }
  };
}
