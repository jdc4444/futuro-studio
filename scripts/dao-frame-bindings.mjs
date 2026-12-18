// The originals run in private closures. Bind the existing transport at a
// distinctive declaration shared by copies of the same historical player.
// Do not try to reproduce their geometry or advance by simulated keypresses.
const bindings = [
  ['let count = 0; // 0..8\n    let playing = false;', `
    count:9,index:count,label:i=>i===8?'8 · Carry':'Count '+i,seek(i){
      playing=false;count=i;document.getElementById('playBtn').textContent='Play';
    }`],
  ['function bump(delta) {\n      prevN = N;\n      N = (N + delta) % 10000;', `
    count:71,sampled:true,
    values:[...Array.from({length:65},(_,i)=>i),99,100,999,1000,9998,9999],
    get index(){return this.values.indexOf(N)},label(i){return 'Count '+this.values[i]},
    seek(i){
      auto=false;autoAcc=0;autoBtn.textContent='Auto';
      prevN=N;N=this.values[i];
      flashTimer=1;updateReadout();draw();
    }`],
  ['let prog = 0; // 0 .. 1 normalized progress through the bolt', `
    count:9,index:Math.round(prog*8),label:i=>'Step '+i,seek(i){
      playing=false;prog=i/8;hold=0;document.getElementById('playBtn').textContent='Play';
    }`],
  ['const PREPARED = BUNDLE.epochs.map((ep, idx) => {', `
    count:PREPARED.length,index:epochIdx,
    label:i=>PREPARED[i].label||'Epoch '+(i+1),seek(i){epochIdx=i;syncUI()}`],
  ['const SPAN = 64, PERIOD = 68; // 64 zigzag stations', `
    count:PERIOD,index:clock.sample(PERIOD),label:i=>'Beat '+(i+1),
    seek(i){setPlay(false);phase=0;clock.set(i);draw()}`],
  ['function selectStage(i) {\n    st.idx = i;', `
    count:STAGES.length,index:st.idx,label:i=>'Stage '+(i+1),seek:i=>selectStage(i)`],
  ['function choose(i){index=(i+entries.length)%entries.length;zoom=1;', `
    count:entries.length,index,label:i=>routes[i],seek(i){play(false);choose(i)}`],
  ['function go(t, play) { turn = ((t % N) + N) % N;', `
    count:N,index:turn,label:i=>'Turn '+i,seek(i){playing=false;go(i,false);draw()}`],
  ['let u = 0, dir = 1, playing = true, target = null, chosen = shown.slice()', `
    count:LAST+1,index:Math.round(u),label:i=>'Step '+i,
    seek(i){playing=false;target=null;u=i;playBtn.textContent='▶';playBtn.setAttribute('aria-label','Play');draw(u)}`],
  ['let beat = 0; // 0..5', `
    count:beats.length,index:beat,label:i=>beats[i].title,seek(i){beat=i}`],
  ['let tickA = 0;  // 0..8', `
    count:9,index:tickA,label:i=>'Tick '+i,seek(i){
      if(playing)document.getElementById('togglePlay').click();
      tickA=0;regA=3;regB=1;pourDir=-1;
      for(let j=0;j<i;j++)advanceStep();
    }`],
  ['let count = 0; // 0..64 on ONE single clock!', `
    count:65,index:count,label:i=>'Tick '+i,seek(i){
      playing=false;document.getElementById('playBtn').textContent='Play';count=i;
    }`],
  ['function step() {\n      count = count >= 16 ? 1 : count + 1;', `
    count:16,index:count-1,label:i=>'Count '+(i+1),seek(i){
      if(timer)document.getElementById('playBtn').click();
      count=i+1;render();
    }`],
  ['function go(k){i=(k+steps.length)%steps.length;', `
    count:steps.length,index:i,label:n=>'Step '+(n+1),seek:n=>go(n)`],
  ['function swipeRow(delta) {\n        const d = delta > 0 ? 1 : -1;', `
    count:currentFrame().keys.length,index:currentFrame().keys.indexOf(frontKey()),
    label:i=>currentFrame().keys[i],seek(i){
      playing=false;
      const delta=i-currentFrame().keys.indexOf(frontKey());
      for(let j=0;j<Math.abs(delta);j++)swipeRow(delta);
    }`],
  ['let days = 355, frac = 0, playing = true, morph = 0.0', `
    count:365,index:days%365,label:i=>'Day '+(i+1),
    seek(i){playing=false;days=i;frac=0;document.getElementById('playBtn').textContent='Play'}`],
  ['const stepTo = i => { show(i); held = 1;', `
    count:steps.length,index:k,label:i=>'Step '+(i+1),seek:i=>stepTo(i)`],
  ['const mod=n=>(n%6+6)%6', `
    count:6,index:mod(target),label:i=>title(i),seek(i){playing=false;target=u=i;update()}`],
  ['function stepTurn(delta) {\n        const st = STUDIES[studyIdx];', `
    count:STUDIES[studyIdx].steps,index:turn,label:i=>'Turn '+i,
    seek(i){playing=false;stepTurn(i-turn)}`],
  ['function commitPick(dir = 1) {', `
    count:W,index:cardPtr,label:i=>'Pick '+i,
    seek(i){
      if(playing)document.getElementById('playBtn').click();
      // The ordinary reset pre-weaves ten rows for display. A direct
      // seek starts from the empty loom and reuses its actual pick logic.
      woven=[];cardPtr=0;prismFace=0;shuttleDir=1;
      for(let j=0;j<i;j++)commitPick(1);
      camPhase=0.5;updateTelemetry();
    }`],
  ["document.getElementById('stepMonth').onclick = () => { tYears += 19 / 235; };", `
    count:235,index:Math.floor(tYears*235/19)%235,label:i=>'Month '+(i+1),
    seek(i){
      if(playing)document.getElementById('playBtn').click();
      tYears=i*19/235;
    }`],
  ['const MAXS=10,CAPN=300000;', `
    count:MAXS,index:S-1,label:i=>'Step '+(i+1),seek(i){
      playing=false;
      build(i+1);S=i+1;dir=0;u=1;
    }`]
];
export function bindArchivedFrames(html) {
  // These machines can run forever. Offer the first 128 instructions,
  // stopping early for a halted program, using the player's own transition.
  if (html.includes('function advance(s,program) {')) {
    const verse=html.includes('let app=parseVerse(english)');
    const signature=verse?'function step(){last=s.pc;':'function tick(){s=advance(s,program);';
    if(html.includes(signature))return html.replace(signature,`window.daoFrames=()=>{
      const tape=${verse?'app.program':'program'};
      const states=[${verse?'{...initial(0n,0n),pc:app.entry}':'saved'}];
      while(states.length<=128){
        const head=states[states.length-1];
        if(!tape[head.pc]||tape[head.pc].op==='HALT')break;
        states.push(advance(head,tape));
      }
      return {count:states.length,index:Number(s.t),label:i=>'Tick '+i,
        seek(i){${verse?'pause();last=i?states[i-1].pc:null;':'stop();'}s=states[i];${verse?'draw':'render'}();}
      };
    };
    `+signature);
  }
  for (const [signature,body] of bindings) {
    if (html.includes(signature)) {
      return html.replace(signature,()=> 'window.daoFrames=()=>({'+body+'});\n'+signature);
    }
  }
  return html;
}
