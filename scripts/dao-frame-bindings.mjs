// The originals run in private closures. Bind the existing transport at a
// distinctive declaration shared by copies of the same historical player.
// Do not try to reproduce their geometry or advance by simulated keypresses.
const bindings = [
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
  ['function begin(nx){if(carryAt===null&&nV[nx]>5000)', `
    count:MAXS,index:S-1,label:i=>'Step '+(i+1),seek(i){
      if(playing)playBtn.click();
      build(i+1);S=i+1;dir=0;u=1;
    }`]
];
export function bindArchivedFrames(html) {
  for (const [signature,body] of bindings) {
    if (html.includes(signature)) {
      return html.replace(signature,()=> 'window.daoFrames=()=>({'+body+'});\n'+signature);
    }
  }
  return html;
}
