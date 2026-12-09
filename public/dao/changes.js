import {sequenceNotes} from './sequence-reading.js';
import {cornerSeed} from './counters.js';
import {voiced} from './voiced.js';
import {helix, hiddenTreePoint, treePaths, hexagramShells} from './spheres.js';

// Top-to-bottom bit strings. The least significant bit is the bottom line.
// Array position is the book's received number, starting at one.
const entries = [
  ['111111','乾','Heaven','1-qian-the-creative'],
  ['000000','坤','Earth','2-kun-the-receptive'],
  ['010001','屯','Initial difficulty','3-zhun-difficulty-at-the-beginning'],
  ['100010','蒙','Youthful inexperience','4-meng-youthful-folly'],
  ['010111','需','Waiting','5-xu-waiting'],
  ['111010','訟','Dispute','6-song-conflict'],
  ['000010','師','The army','7-shi-the-army'],
  ['010000','比','Holding together','8-bi-holding-together'],
  ['110111','小畜','Small restraint','9-xiao-chu-the-taming-power-of-the-small'],
  ['111011','履','Treading','10-lu-treading'],
  ['000111','泰','Peace','11-tai-peace'],
  ['111000','否','Stagnation','12-pi-standstill'],
  ['111101','同人','Fellowship','13-tong-ren-fellowship-with-men'],
  ['101111','大有','Great possession','14-da-you-possession-in-great-measure'],
  ['000100','謙','Modesty','15-qian-modesty'],
  ['001000','豫','Enthusiasm','16-yu-enthusiasm'],
  ['011001','隨','Following','17-sui-following'],
  ['100110','蠱','Repairing decay','18-gu-work-on-what-has-been-spoiled'],
  ['000011','臨','Approach','19-lin-approach'],
  ['110000','觀','Contemplation','20-guan-contemplation'],
  ['101001','噬嗑','Biting through','21-shi-ke-biting-through'],
  ['100101','賁','Adornment','22-bi-grace'],
  ['100000','剝','Stripping away','23-bo-splitting-apart'],
  ['000001','復','Return','24-fu-return'],
  ['111001','无妄','Innocence','25-wu-wang-innocence'],
  ['100111','大畜','Great restraint','26-da-chu-the-taming-power-of-the-great'],
  ['100001','頤','Nourishment','27-yi-the-corners-of-the-mouth'],
  ['011110','大過','Great excess','28-da-guo-preponderance-of-the-great'],
  ['010010','坎','The abyss','29-kan-the-abysmal'],
  ['101101','離','Fire','30-li-the-clinging-fire'],
  ['011100','咸','Influence','31-xian-influence'],
  ['001110','恆','Duration','32-heng-duration'],
  ['111100','遯','Retreat','33-dun-retreat'],
  ['001111','大壯','Great strength','34-da-zhuang-the-power-of-the-great'],
  ['101000','晉','Advance','35-jin-progress'],
  ['000101','明夷','Darkening of the light','36-ming-yi-darkening-of-the-light'],
  ['110101','家人','The family','37-jia-ren-the-family'],
  ['101011','睽','Opposition','38-kui-opposition'],
  ['010100','蹇','Obstruction','39-jian-obstruction'],
  ['001010','解','Release','40-xie-deliverance'],
  ['100011','損','Decrease','41-sun-decrease'],
  ['110001','益','Increase','42-yi-increase'],
  ['011111','夬','Breakthrough','43-guai-break-through'],
  ['111110','姤','Encounter','44-gou-coming-to-meet'],
  ['011000','萃','Gathering','45-cui-gathering-together'],
  ['000110','升','Rising','46-sheng-pushing-upward'],
  ['011010','困','Exhaustion','47-kun-oppression'],
  ['010110','井','The well','48-jing-the-well'],
  ['011101','革','Revolution','49-ge-revolution'],
  ['101110','鼎','The cauldron','50-ding-the-caldron'],
  ['001001','震','Thunder','51-zhen-the-arousing'],
  ['100100','艮','Stillness','52-gen-keeping-still-mountain'],
  ['110100','漸','Gradual progress','53-jian-development'],
  ['001011','歸妹','The marrying maiden','54-gui-mei-the-marrying-maiden'],
  ['001101','豐','Abundance','55-feng-abundance'],
  ['101100','旅','The traveler','56-lu-the-wanderer'],
  ['110110','巽','Wind','57-xun-the-gentle'],
  ['011011','兌','Joy','58-dui-the-joyous-lake'],
  ['110010','渙','Dispersion','59-huan-dispersion'],
  ['010011','節','Limitation','60-jie-limitation'],
  ['110011','中孚','Inner truth','61-zhong-fu-inner-truth'],
  ['001100','小過','Small excess','62-xiao-guo-preponderance-of-the-small'],
  ['010101','既濟','After completion','63-ji-ji-after-completion'],
  ['101010','未濟','Before completion','64-wei-ji-before-completion'],
];
export const hexagrams = entries.map(([word,name,gloss,slug],i)=>({
  word,name,gloss,number:i+1,sourceUrl:'https://iching.recursive.eco/hexagram/'+slug+'.html'
}));
const trigram = [
  ['Earth','Malkhut',9], ['Thunder','Gevurah',4], ['Water','Yesod',8], ['Lake','Chesed',3],
  ['Mountain','Netzach',6], ['Fire','Tiferet',5], ['Wind','Hod',7], ['Heaven','Daʿat',10],
];
const upperInk='#e4aa71', lowerInk='#83bad9', quiet='rgba(127,127,127,.42)';
const stations=[...helix,hiddenTreePoint];
const crowley='https://hermetic.net/crowley/magick-without-tears/mwt_65';
const decode=word=>[trigram[parseInt(word.slice(0,3),2)],trigram[parseInt(word.slice(3),2)]];
export function changeLine(index,line){
  const value=parseInt(hexagrams[index].word,2) ^ (1 << (line-1));
  return hexagrams.findIndex(h=>parseInt(h.word,2)===value);
}
function glyph(a,word,angle,colors){
  const c=Math.cos(angle),s=Math.sin(angle);
  const point=(x,y)=>[-.66+x*c-y*s,x*s+y*c,.01];
  for(let i=0;i<6;i++){
    const bit=word[i]==='1', y=(2.5-i)*.155+(i<3?.025:-.025), color=colors[i<3?0:1];
    const stroke=(l,r)=>a.line(point(l,y),point(r,y),color,2);
    if(bit)stroke(-.22,.22);else{stroke(-.22,-.05);stroke(.05,.22)}
    a.dot(point(-.32,y),Math.max(1.4,Math.min(6,a.scale*.021)),color,bit);
  }
}
function showTree(a,reading,colors){
  const c=Math.cos(a.orbitYaw),s=Math.sin(a.orbitYaw);
  const cp=Math.cos(a.orbitPitch),sp=Math.sin(a.orbitPitch);
  const p=stations.map(([x,y,z])=>{
    const d=x*s+z*c;
    return [.64+.86*(x*c-z*s),.86*(y*cp-d*sp),.86*(d*cp+y*sp)];
  });
  treePaths.forEach(([j,k])=>a.line(p[j-1],p[k-1],quiet,.9));
  p.forEach((v,i)=>a.dot(v,Math.max(1.3,a.scale*.009),quiet,i!==10));
  a.label([.64,.96,.2],'Tree · Crowley');
  if(!reading)return;
  const [up,lo]=decode(reading.word);
  for(const [i,entry] of [up,lo].entries()){
    const v=p[entry[2]],same=up[2]===lo[2],r=same&&i===0?.075:.049;
    a.ring(v,r,colors[i],2);a.dot(v,Math.max(2,a.scale*.012),colors[i]);
    if(!same||i===1)a.label([v[0],v[1]-.12,v[2]],entry[1]);
  }
  a.caption('Above · '+up[0]+' → '+up[1]+'\nBelow · '+lo[0]+' → '+lo[1]);
}
function title(a,h){a.label([-.66,.85,0],h.number+' · '+h.name);a.label([-.66,.65,0],h.gloss)}
function atlas(a){
  const h=hexagrams[a.turn],colors=[upperInk,lowerInk];
  glyph(a,h.word,0,colors);title(a,h);
  a.label([-.66,-.62,0],h.word.slice(0,3)+'  '+h.word.slice(3));
  showTree(a,h,colors);
}
function reversal(a){
  const back=a.t>=4,leg=a.t%4;
  const t=Math.min(1,Math.max(0,(leg-.6)/2.8));
  const eased=t*t*(3-2*t),u=back?1-eased:eased;
  const h=u===0?hexagrams[40]:u===1?hexagrams[41]:null;
  glyph(a,hexagrams[40].word,Math.PI*u,[upperInk,lowerInk]);
  if(h){
    title(a,h);a.label([-.66,-.62,0],h.word.slice(0,3)+'  '+h.word.slice(3));
  }else{
    a.label([-.66,.85,0],back?'42 → 41':'41 → 42');
    a.caption('Turn the six lines upside down.');
  }
  showTree(a,h,u===1?[lowerInk,upperInk]:[upperInk,lowerInk]);
}
// The outgoing top bit returns complemented at the bottom of this Johnson counter.
function nextSeason(word) {
  return ((word << 1) & 63) | (1 ^ (word >> 5));
}
const seasons = [];
for (let word = 0; ; ) {
  seasons.push(hexagrams.find(h => parseInt(h.word, 2) === word));
  word = nextSeason(word);
  if (word === 0) break;
}
function seasonAt(turn) {
  return seasons[((turn % seasons.length) + seasons.length) % seasons.length];
}

function waxingWaning(a) {
  const figure = seasonAt(a.turn);
  const spacing = .245, dotX = .27;
  const row = slot => (2.5 - slot) * spacing;
  const arc = u => [dotX + .53 * Math.sin(Math.PI*u), row(0) * Math.cos(Math.PI*u), 0];
  const t = Math.max(0, (a.phase - .16) / .84);
  const u = t*t*(3 - 2*t);
  if (a.flag('trails')) {
    let last = arc(0);
    for (let i = 1; i <= 32; i++) {
      const next = arc(i/32);
      a.line(last, next, 'rgba(127,127,127,.22)', .8);
      last = next;
    }
  }
  for (let id = 0; id < 6; id++) {
    // Identity stays with the dot; its slot moves up once per turn.
    const slot = (id - a.turn % 6 + 6) % 6;
    const returning = slot === 0;
    const [x,y] = returning ? arc(u) : [dotX, row(slot) + spacing*u];
    let on = figure.word[slot] === '1';
    if (returning && u >= .82) on = !on;

    // Let the returning line fold into its own dot during transit.
    const extent = returning ? Math.max(0, 1 - Math.min(u,1-u)/.18) : 1;
    if (extent > .001) {
      const stroke = (left,right) => a.line([x-left*extent,y,0], [x-right*extent,y,0], null, 2.5);
      if (on) stroke(.74,.09);
      else { stroke(.74,.465); stroke(.365,.09); }
    }
    const color = returning && u > 0 && u < 1 && a.flag('color') ? '#df9c60' : null;
    a.dot([x,y,.01], Math.max(4,Math.min(9,a.scale*.031)), color, on);
  }
  a.label([0,.94,0], figure.number+' · '+figure.name+' · '+figure.gloss);
}

function receivedFigure(turn) {
  return hexagrams[(turn + hexagrams.length) % hexagrams.length];
}

// The book supplies the successor. XOR identifies exactly which line positions differ.
const receivedTurns = hexagrams.map((from,i) => {
  const to = receivedFigure(i+1);
  const mask = parseInt(from.word,2) ^ parseInt(to.word,2);
  const opens = [], fills = [];
  for (let line = 1; line <= 6; line++) {
    if (mask & (1 << (line-1))) (to.word[6-line] === '1' ? fills : opens).push(line);
  }
  function phrase(lines, verb) {
    if (!lines.length) return '';
    if (lines.length === 6) return 'All six '+verb;
    return (lines.length === 1 ? 'Line ' : 'Lines ')+lines.join(', ')+' '+verb+(lines.length === 1 ? 's' : '');
  }
  const caption = [phrase(opens,'open'), phrase(fills,'fill')].filter(Boolean).join(' · ');
  const span = (to.number === 1 ? 'Replay · ' : '')+from.number+' → '+to.number;
  return {mask,caption,span};
});

function currentChange(a) {
  return receivedTurns[a.firstTurn || a.phase >= .38 ? a.turn : (a.turn+63)%64];
}

function nestedKingWen(a) {
  const figure=receivedFigure(a.turn), change=currentChange(a);
  hexagramShells(a,parseInt(figure.word,2),change.mask);
  const rollover=a.turn===0 && !a.firstTurn && a.phase<.4;
  a.caption(figure.number+' · '+figure.name+' · '+figure.gloss+'\n'+change.span+' · '+change.caption+
    (rollover ? '\nOne turn of all 64' : ''));
}

function kingWen(a) {
  const figure = receivedFigure(a.turn);
  const upcoming = a.firstTurn || a.phase >= .38;
  const change = currentChange(a);
  const t = Math.max(0, (a.phase-.48)/.52);
  const ease = t*t*(3-2*t);
  const dotX = .27, radius = Math.max(4,Math.min(9,a.scale*.031));
  for (let line = 1; line <= 6; line++) {
    const y = (line-3.5)*.245;
    const on = figure.word[6-line] === '1';
    const changing = Boolean(change.mask & (1 << (line-1)));
    const color = changing && a.flag('color') ? '#df9c60' : null;
    const gap = .052*(changing && upcoming ? (on ? ease : 1-ease) : Number(!on));
    a.line([-.47,y,0], [-.145-gap,y,0],color,2.5);
    a.line([-.145+gap,y,0],[.18,y,0],color,2.5);
    a.dot([dotX,y,.01],radius,color,on);
    if (changing && a.flag('trails')) a.ring([dotX,y,.01],(radius+3)/a.scale,color);
    a.label([-.62,y,0],String(line));
  }
  a.label([0,.94,0],figure.number+' · '+figure.name+' · '+figure.gloss);
  a.label([0,-.86,0],change.span);
  a.caption(change.caption);
}

// The five high counter bits address the book's ordered pair openings.
const pairOpenings=hexagrams.filter((_,index)=>index%2===0).map(h=>h.word);
function pairAt(turn){
  const index=turn%64, opening=pairOpenings[index>>1];
  const reversed=Array.from(opening).reverse().join('');
  const complement=reversed===opening;
  const partner=complement?Array.from(opening,b=>b==='0'?'1':'0').join(''):reversed;
  const {number,name,gloss,sourceUrl}=hexagrams[index];
  return {number,name,gloss,sourceUrl,word:index%2?partner:opening,complement};
}
// Three incident edges have midpoints on +x, +y, +z. Their half-turn
// images on the dual give the slots for lines 6, 5, 4, respectively.
const halfTurn=([x,y,z])=>[-y,-x,-z];
const lower=[3,2,1,0].map(i=>cornerSeed[i].map(x=>x*.56));
const upper=lower.map(halfTurn);
const hexEdges=[
  ...lower.slice(1).map(p=>[lower[0],p]),
  ...upper.slice(1).reverse().map(p=>[upper[0],p])
];
function turnOnGrid(p,angle){
  if(angle===0)return p;
  if(angle===Math.PI)return halfTurn(p);
  const [x,y,z]=p,axis=(x-y)/2,c=Math.cos(angle),s=Math.sin(angle)*Math.SQRT1_2;
  return [axis+(x-axis)*c-z*s,-axis+(y+axis)*c-z*s,z*c+(x+y)*s];
}
// Orthonormal reading frame: across (1,-1,0), up (1,1,1), eye (-1,-1,2).
// In each upper row the two rays from the joint are (-1,0,1) and (0,-1,1):
// equal tetrahedral edges at 60 degrees. Both project to the same horizontal.
function foldedStroke(row, x, angle){
  const level=Math.abs(5-2*row);
  const rail=Math.round(level/3);
  const distance=4*Math.abs(x)/.58;
  const jointDepth=(2*(level-2*rail)-2*rail)/Math.sqrt(6);
  const side=row<3?1:-1;
  const across=Math.sign(x)*distance/Math.sqrt(2);
  const up=side*level/Math.sqrt(3);
  const depth=side*(jointDepth+3*distance/Math.sqrt(6));
  const c=Math.cos(angle),s=Math.sin(angle),unit=.225;
  const y=up*c-depth*s,z=up*s+depth*c;
  // Use the lattice's z-axis as world up. A sideways orbit now exposes the fold.
  return [unit*across,unit*(y+Math.SQRT2*z)/Math.sqrt(3),unit*(z-Math.SQRT2*y)/Math.sqrt(3)];
}
const canonNotes=sequenceNotes(hexagrams);

// Rotate each upper row around the corresponding point on its middle row.
// All three folds retain their shape and exchange slots around that row.
function turnTrigramRow(row,x,angle){
  const here=foldedStroke(row,x,angle),axis=foldedStroke(1,x,angle),pivot=foldedStroke(1,x,0);
  return here.map((v,i)=>pivot[i]+v-axis[i]);
}
const readingPitch=Math.atan(Math.SQRT2);
function orbit([x,y,z],yaw,pitch){
  const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
  const depth=x*sy+z*cy;
  return [x*cy-z*sy,y*cp-depth*sp,depth*cp+y*sp];
}
function between(p,q,t){
  return p.map((v,i)=>v+(q[i]-v)*t);
}
// Angular distance from the reading direction controls the reversible fold.
function openingAt(yaw,pitch){
  const alignment=Math.sin(pitch)*Math.sin(readingPitch)
    +Math.cos(pitch)*Math.cos(readingPitch)*Math.cos(yaw);
  const distance=Math.acos(Math.max(-1,Math.min(1,alignment)));
  const t=Math.max(0,1-distance/readingPitch);
  return t*t*(3-2*t);
}
function projectionTree(a,current,next,u,open){
  const points=stations.map(p=>orbit(p,a.orbitYaw,a.orbitPitch));
  const guide=1-open;
  if(guide>.001){
    const ink='rgba(127,127,127,'+(.42*guide).toFixed(3)+')';
    for(const [i,j] of treePaths)a.line(points[i-1],points[j-1],ink,.9);
    points.forEach((p,i)=>a.dot(p,2*guide,ink,i!==helix.length));
  }
  const from=decode(current.word),to=decode(next.word);
  return from.map(([,name,start],half)=>{
    const end=to[half][2],color=half===0?upperInk:lowerInk;
    // Only adjacent numbered stations share a lightning segment. Daʿat is separate.
    const onBolt=start<helix.length&&end<helix.length&&Math.abs(start-end)===1;
    let head=points[u===1?end:start];
    if(onBolt&&u>0){
      head=between(points[start],points[end],u);
      if(guide>.001)a.line(points[start],head,color,2.8*guide);
    }
    if(guide>.001){
      if(half===0)a.ring(head,.065*guide,color,2);
      else a.dot(head,Math.max(2.7,Math.min(5,a.scale*.028))*guide,color);
    }
    const target=u>0&&start!==end?' → '+to[half][1]:'';
    a.label([0,-1.12-half*.17,0],(half===0?'○ ':'● ')+name+target);
    return head;
  });
}
function pairedSequence(a,mode){
  const spatial=mode==='tetrahedra', folded=mode==='projection';
  const current=pairAt(a.turn),next=pairAt(a.turn+1),carry=(a.turn&1)===1;
  const terminal=folded&&current.number===64;
  const compare=folded&&(current.number===40||current.number===42);
  const lowerBits=compare?(parseInt(current.word.slice(0,3),2)^parseInt(current.word.slice(3),2)):0;
  const rotate=!carry&&!current.complement;
  const progress=folded?Math.max(0,(a.phase-.48)/.52):Math.max(0,Math.min(1,(a.phase-.12)/.76));
  const u=progress*progress*(3-2*progress);
  const angle=rotate?Math.PI*u:0, c=Math.cos(angle),s=Math.sin(angle);
  const open=folded?openingAt(a.orbitYaw,a.orbitPitch):1;
  const heads=folded?projectionTree(a,current,terminal?current:next,u,open):null;
  if(spatial){
    for(const tetra of [lower,upper]){
      const corners=tetra.map(p=>turnOnGrid(p,angle));
      for(let i=1;i<4;i++)for(let j=1;j<i;j++)
        a.line(corners[i],corners[j],'rgba(127,127,127,.33)',1);
      for(const corner of corners)a.dot(corner,2.8,null,true);
    }
  }
  for(let row=0;row<6&&open>0;row++){
    const half=row<3?0:1;
    // When a pair reverses, each physical row trades halves along with its arm.
    const anchor=folded&&rotate?between(heads[half],heads[1-half],u):heads?.[half];
    const y=(2.5-row)*.24;
    const [p,q]=hexEdges[5-row];
    function point(x){
      if(folded){
        const p=compare&&row<3?turnTrigramRow(row,x,Math.PI*u):foldedStroke(row,x,angle);
        return between(anchor,orbit(p,a.orbitYaw,a.orbitPitch),open);
      }
      if(!spatial)return [c*x-s*y,s*x+c*y,0];
      const t=(x+.58)/1.16;
      return turnOnGrid(p.map((v,i)=>v+(q[i]-v)*t),angle);
    }
    const gap0=current.word[row]==='0'?.115:0;
    let gap1=next.word[row]==='0'?.115:0;
    if(rotate||terminal||(compare&&row<3))gap1=gap0;
    else if(compare)gap1=(lowerBits&(1<<(5-row)))?0:.115;
    const gap=gap0+(gap1-gap0)*u;
    // The tortoise passage travels with Decrease 5 into Increase 2.
    const tracked=(current.number===41&&row===1)||(current.number===42&&row===4&&(!carry||u===0));
    const upperSlot=rotate&&u>.5?row>=3:row<3;
    const ink=folded?(upperSlot?upperInk:lowerInk):tracked&&a.flag('color')?upperInk:null;
    if(gap===0&&!folded)a.line(point(-.58),point(.58),ink,5);
    else{const width=folded?5*open:5;a.line(point(-.58),point(-gap),ink,width);a.line(point(gap),point(.58),ink,width)}
    if(spatial){
      const on=rotate||u<.5?current.word[row]==='1':next.word[row]==='1';
      a.dot(point(0),Math.max(3,Math.min(6,a.scale*.027)),ink,on);
      // These are slot numbers fixed to the reading frame, like the face of a clock.
      a.label(p.map((v,i)=>(v+q[i])*.66),String(6-row));
    }
  }
  const display=u===1?next:current;
  const pair=Math.ceil(display.number/2),phase=display.number%2?'○':'●';
  const title=display.number+' · '+display.name+' · '+display.gloss;
  if(folded){
    a.caption(canonNotes[a.turn]);return;
  }
  if(!spatial)a.label([0,1.03,0],title);
  const action=carry?'Carry → pair '+Math.ceil(next.number/2):rotate?'Half-turn':'Complement all six lines';
  a.caption((spatial?title+'\n':'')+'Pair '+pair+' / 32   '+phase+'\n'+current.number+' → '+next.number+' · '+action);
}

const shared={group:'I Ching and Hermetic Qabalah',objectOrbit:true,source:'The Chinese Cosmos · Aleister Crowley',sourceUrl:crowley};
export const studies=[
  voiced,
  {...shared,id:'decrease-increase-crowley',title:'41 ⇄ 42 · Decrease and Increase',period:8,turnMs:1050,draw:reversal,
    details:'The six lines of Decrease turn upside down to form Increase. Each dot retains its line value and color. The Tree highlights a pair of stations only when the lines form a complete upright figure. Crowley supplied the eight trigram correspondences. The gallery supplies the helical 3D layout.'},
  {...shared,id:'i-ching-64',title:'The 64 hexagrams · I Ching and Crowley',period:64,turnMs:2600,reader:true,draw:atlas,
    details:'All 64 figures are indexed in received King Wen order. Number the lines upward from the bottom. Read the top three as the upper trigram and the bottom three as the lower. Crowley’s later table maps each trigram to a Tree station, so an ordered pair of stations preserves the full six-line figure. In 28 of the 32 adjacent pairs, turn the figure upside down. In the four pairs whose figures look the same upside down, complement all six lines. The English names are short glosses. Open the text for the judgment and individual lines in Chinese and James Legge’s translation. The helical layout comes from the earlier 3D Tree study.'},
  {id:'return-waxing-waning',title:'Return · the twelve waxing and waning hexagrams',group:'I Ching',
    period:seasons.length,turnMs:1850,animateStep:true,draw:waxingWaning,figureAt:seasonAt,
    source:'Stanford Encyclopedia of Philosophy · The Yijing',sourceUrl:'https://plato.stanford.edu/archives/fall2020/entries/chinese-change/',
    details:'The traditional twelve waxing and waning hexagrams (消息卦) follow the growth of yang from below and then of yin from below. A six-bit Johnson counter generates these figures from six broken lines. Each dot keeps its identity as it moves. Five rise one place. The top dot follows the curved path, changes value near the bottom, and becomes the new bottom line. One turn completes one hexagram change. The feedback circuit is our mathematical model of this twelve-figure sequence within the 64.'},
  {id:'king-wen-pairs',title:'King Wen · one bit per pair',group:'I Ching',period:64,
    planar:true,startPaused:true,previewTurn:40,turnMs:1550,animateStep:true,figureAt:pairAt,draw:pairedSequence,
    source:'Zhouyi · Sequence of the Hexagrams',sourceUrl:'https://ctext.org/book-of-changes/xu-gua',
    details:'The received text supplies 32 ordered opening figures. The low bit turns each opener upside down, or complements all six lines when reversal leaves it unchanged. Its return to zero carries into the next pair. Gold follows the broken fifth line of Decrease into the second line of Increase. After 64 the viewer cycles to 1.'},
  {id:'king-wen-pairs-3d',title:'King Wen pairs · double tetrahedron',group:'I Ching',period:64,
    startPaused:true,previewTurn:40,turnMs:1800,animateStep:true,figureAt:pairAt,draw:a=>pairedSequence(a,'tetrahedra'),
    source:'Zhouyi · Sequence of the Hexagrams',sourceUrl:'https://ctext.org/book-of-changes/xu-gua',
    details:'Lines 1–3 are the three edges incident to the positive corner of the original seed. Their midpoints lie on x, y and z. A half-turn around (1,−1,0) sends these edges to lines 6–4 on the dual. Gaps and open dots read yin. This assignment is ours. The book supplies the pair openings. Complement changes values in place. Carry advances to the next opening.'},
  {id:'hexagram-projection',title:'Hexagrams · the reading angle',readingPitch,openingAt,objectOrbit:true,group:'I Ching',period:64,
    startPaused:true,previewTurn:0,turnMs:3700,stopOnLast:true,animateStep:true,figureAt:pairAt,draw:a=>pairedSequence(a,'projection'),
    source:'Zhouyi · received sequence',sourceUrl:'https://ctext.org/book-of-changes/xu-gua',
    details:'Each bar follows two edges of a translated tetrahedral face. Looking along (−1,−1,2) projects the fold to a horizontal line. Yin opens a gap at the joint. Turn toward the reading angle to unfold the six lines from the two selected stations. Fold to Tree reverses the same motion. The angular interpolation and the receding guide lines are our drawing choices. The row placements and camera are our construction. The pair rule makes the half-turn or complement. Each canon has 18 shapes up to reversal. The Sequence commentary informs the English readings. The book orders the pairs. At 40 and 42 our experiment turns the upper trigram and compares the original halves row by row: different marks give a solid line, matching marks a broken line. Lin Li describes the two trigram changes at 42. The book ends at 64. On the Tree, the upper trigram locates the gold ring and the lower trigram the blue dot. The eight addresses use Aleister Crowley’s later Chinese Cosmos table. A light traces the lightning flash only between consecutive numbered stations. Other address changes appear at the next figure. Daʿat is outside the ten-station flash.'},
  {id:'king-wen-six-dots',title:'Six dots · King Wen sequence',group:'I Ching',period:hexagrams.length,
    turnMs:2450,animateStep:true,figureAt:receivedFigure,draw:kingWen,
    source:'Zhouyi · received text',sourceUrl:'https://ctext.org/book-of-changes',
    details:'The six dots occupy the six line positions, numbered from the bottom. Read open as yin (a broken line) and filled as yang (a solid line). The received King Wen order supplies each successor. Rings mark the positions that differ. Their line gaps move together, and their dots switch together on the turn. Stepping leaves the latest change marked. After 64 the viewer replays from 1.'},
  {id:'king-wen-nested-spheres',title:'King Wen · nested spheres',group:'I Ching',period:hexagrams.length,
    turnMs:2450,animateStep:true,figureAt:receivedFigure,draw:nestedKingWen,
    source:'Zhouyi · received text',sourceUrl:'https://ctext.org/book-of-changes',
    details:'The lower trigram occupies the inner shell and the upper trigram the outer shell. A numbered dot shows each line value. Read lines 1–3 and 4–6 on the x, y and z axes of their shells. Open chooses the negative coordinate and filled chooses the positive. Their three signs locate one cube corner per shell. Rings identify changing lines, and guides connect the two affected corner addresses. King Wen order gives the successive words. At the viewer’s replay from 64 to 1, the third shell marks a carry in the sequence counter. This spatial reading uses the gallery’s radii 1, 2 and 4.'}
];
