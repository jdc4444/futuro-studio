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

const MONTH_HUB = .165; // the middle of the figure with its returning arc: the ring of twelve and the click share it
function waxingWaning(a, ask = null) {
  const turn = ask ? askedAt(ask, a) : a.turn;
  const figure = seasonAt(turn);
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
    const slot = (id - turn % 6 + 6) % 6;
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
  if (!ask) a.label([0,.94,0], figure.number+' · '+figure.name+' · '+figure.gloss);
  if (ask) {
    // the answer can be seen: twelve places round the figure set as on a clock face, the twelfth at the top
    // and the first one place clockwise of it; the asked one is lit
    const k = ((turn % 12) + 12) % 12;
    for (let i = 0; i < 12; i++) {
      const th = (i + 1) * Math.PI / 6;
      a.dot([MONTH_HUB + .8 * Math.sin(th), .8 * Math.cos(th), 0], i === k ? 4 : 2, i === k && a.flag('color') ? '#df9c60' : null, i === k);
    }
    a.caption(ask.words(turn));
  }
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
  const action=carry?'Carry → pair '+Math.ceil(next.number/2):rotate?'Half-turn':'Flip all six lines';
  a.caption((spatial?title+'\n':'')+'Pair '+pair+' / 32   '+phase+'\n'+current.number+' → '+next.number+' · '+action);
}

// An alt of Thirty-two pairs: the Lean theorem received_pair_law, unfolded along one path to the ground.
// Seven turns climb its eight stations on the first pair; then the law runs round the book, pair by pair,
// on the base figure's own motions; the last turn returns everything to six points.
const LAW_STATIONS = ['Hexagram', 'word', 'received', 'receivedAt', 'pairOpening', 'needsComplement', 'derivedPartner', 'received_pair_law'];
const LAW_PERIOD = 71, LAW_R = .9, LAW_X = -1.22, LAW_RUNG = 1.2 / 7;
// Everything in this alt is drawn nine tenths the base's size, so the ring keeps clear of the caption in a wide window.
const LAW_SCALE = .9;
const lawPlace = (k, r = LAW_R) => { const th = k / 64 * 2 * Math.PI; return [r * Math.sin(th), r * Math.cos(th), 0]; };
// The law itself, asked of the site's own table: the partner derived from the opener is the figure the book gives next.
const lawHolds = k => pairAt(k).word === hexagrams[k].word;
function pairLawUnfolded(stage) {
  const small = q => [q[0] * LAW_SCALE, q[1] * LAW_SCALE, q[2] || 0], a = Object.create(stage);
  a.line = (q0, q1, c = null, w = 1) => stage.line(small(q0), small(q1), c, w);
  a.dot = (q, r = 3, c = null, f = true) => stage.dot(small(q), r, c, f);
  const t = ((a.turn % LAW_PERIOD) + LAW_PERIOD) % LAW_PERIOD, p = Math.max(0, Math.min(1, a.phase)), u = p * p * (3 - 2 * p);
  const closing = t === LAW_PERIOD - 1, gold = a.flag('color') ? '#d89a43' : null, first = pairAt(0);
  const b = t <= 5 ? 0 : t === 6 ? 1 : t - 6;      // the base figure's own turn
  // Station 0: six places. They grow into six lines on the first turn and shrink back on the last.
  if (t === 0 || closing) {
    const g = closing ? 1 - u : u;
    for (let row = 0; row < 6; row++) {
      const y = (2.5 - row) * .24, gap = first.word[row] === '0' ? .115 * g : 0;
      if (2.6 * (1 - g) >= .5) a.dot([0, y, 0], 2.6 * (1 - g), null, true);
      if (g > .01) {
        if (gap === 0) a.line([-.58 * g, y, 0], [.58 * g, y, 0], null, 5);
        else { a.line([-.58 * g, y, 0], [-gap, y, 0], null, 5); a.line([gap, y, 0], [.58 * g, y, 0], null, 5); }
      }
    }
  } else {
    const view = Object.create(a);
    view.turn = b; view.phase = t < 5 || t === 6 ? 0 : a.phase; view.label = () => {}; view.caption = () => {};
    pairedSequence(view);
  }
  // The ladder: eight rungs, the lit dot one station higher each turn, its line behind it.
  const level = closing ? 7 * (1 - u) : t >= 7 ? 7 : t + u;
  for (let r = 0; r < 8; r++) a.dot([LAW_X, -.6 + r * LAW_RUNG, 0], 2.2, null, r <= level + 1e-9);
  if (level > .01) a.line([LAW_X, -.6, 0], [LAW_X, -.6 + level * LAW_RUNG, 0], gold, 1.6);
  a.dot([LAW_X, -.6 + level * LAW_RUNG, .01], 4, gold, true);
  // The book: sixty-four places round the figure, the first at the top. A place is filled once the walk has
  // passed it and the law holds there.
  const out = t === 0 ? 0 : t === 1 ? u : closing ? 1 - u : 1;
  if (out > .01) {
    const grown = t < 3 ? 0 : t === 3 ? u : 1;
    const at = t <= 5 ? 0 : t === 6 ? u : closing ? 0 : b + u;
    const passed = t < 3 ? -1 : closing ? 63 : Math.floor(at + 1e-9);
    for (let k = 0; k < 64; k++) {
      const size = (1.4 + (k % 2 ? 0 : grown)) * out;
      if (size >= .5) a.dot(lawPlace(k, LAW_R * out), size, null, k <= passed && lawHolds(k));
    }
    const m = t === 2 ? u : closing ? 1 - u : 1;
    if (t >= 2 && 4 * m >= .5) { const q = lawPlace(t === 2 || closing ? 0 : at, LAW_R * m); a.dot([q[0], q[1], .01], 4 * m, gold, true); }
  }
  // Station 5, the test: each line against its mirror line. The three arcs come out on one turn and go back on the next.
  if (t === 4 || t === 5) {
    const reach = t === 4 ? u : 1 - u;
    for (let r = 0; r < 3 && reach > .01; r++) {
      const y = (2.5 - r) * .24, w = .12 - .04 * r, same = first.word[r] === first.word[5 - r];
      let last = [.61, y, 0];
      for (let i = 1; i <= 16; i++) {
        const s = reach * i / 16, next = [.61 + w * Math.sin(Math.PI * s), y * Math.cos(Math.PI * s), 0];
        a.line(last, next, same ? gold : 'rgba(127,127,127,.45)', 1.2); last = next;
      }
    }
  }
  const pair = (b >> 1) + 1, flip = pairAt(b & ~1).complement, how = flip ? 'flip all six lines' : 'half-turn';
  const said = [
    'six places, each whole or broken',
    'a figure built from its six lines · ' + first.word,
    'the book’s sixty-four, as written',
    'the figure at a place in the book · the first',
    'every other place opens a pair · pair 1 of 32',
    'is it the same upside down? ' + (first.complement ? 'yes' : 'no'),
    (first.complement ? 'the same upside down, so ' : 'not the same upside down, so ') + how
  ];
  if (closing) a.caption('All thirty-two hold · return');
  else if (t < 7) a.caption(said[t] + ' · ' + LAW_STATIONS[t]);
  else a.caption('pair ' + pair + ' of 32 · ' + (b % 2
    ? hexagrams[b - 1].number + ' → ' + hexagrams[b].number + ' · the book’s next figure is ' + (lawHolds(b) ? 'the same' : 'not the same')
    : hexagrams[b].number + ' ' + hexagrams[b].name + ' · ' + how) + ' · received_pair_law');
}

// ---------------------------------------------------------------------------
// Ground-up verified native 2D/3D I Ching geometry (Shuogua 2, 3, 10 & Shao Yong Xiantian).
// Zero coordinate morphing: every 3D point is rigid in R^3; pure Stage orthographic
// perspective projects the SAME 3D shape to:
//   - Front view (yaw=0, pitch=0):      Exact 2D six-line I Ching hexagram + center ●/○ dots
//   - Overhead view (yaw=0, pitch=π/2): Exact 6-pointed Stella Octangula star (Shuogua 10 T+ / T-)
//   - 3D view (yaw=0.56, pitch=0.34):   Two isometric {±1}³ binary cubes + 6 equilateral parity layers,
//                                       where one rigid 180° SO(3) X-axis rotation (X,Y,Z)->(X,-Y,-Z)
//                                       maps Stroke(k,b) === Stroke(7-k,b) AND LowerCube === ReversedUpperCube.
// ---------------------------------------------------------------------------
export const NATIVE_TRIGRAMS = [
  // Indexed by 3-bit bottom-LSB value (b1*1 + b2*2 + b3*4)
  { val: 0, zh: '坤', sym: '☷', en: 'Earth',    family: 'T− · Mother',           signs: [-1, -1, -1], degree: 1 },
  { val: 1, zh: '震', sym: '☳', en: 'Thunder',  family: 'T+ · Eldest son',       signs: [ 1, -1, -1], degree: 2 },
  { val: 2, zh: '坎', sym: '☵', en: 'Water',    family: 'T+ · Middle son',       signs: [-1,  1, -1], degree: 3 },
  { val: 3, zh: '兌', sym: '☱', en: 'Lake',     family: 'T− · Youngest daughter',signs: [ 1,  1, -1], degree: 4 },
  { val: 4, zh: '艮', sym: '☶', en: 'Mountain', family: 'T+ · Youngest son',     signs: [-1, -1,  1], degree: 5 },
  { val: 5, zh: '離', sym: '☲', en: 'Fire',     family: 'T− · Middle daughter',  signs: [ 1, -1,  1], degree: 6 },
  { val: 6, zh: '巽', sym: '☴', en: 'Wind',     family: 'T− · Eldest daughter',  signs: [-1,  1,  1], degree: 7 },
  { val: 7, zh: '乾', sym: '☰', en: 'Heaven',   family: 'T+ · Father',           signs: [ 1,  1,  1], degree: 8 },
];

const UNIFIED_W = 0.54;
const UNIFIED_GAP = 0.112;
const UNIFIED_STEP = 0.225;
const UNIFIED_SEP = 0.024;
const UNIFIED_YC = UNIFIED_STEP + UNIFIED_SEP + UNIFIED_STEP * 0.5; // 0.3615: exact centroid of rows 1..3 & 4..6
const UNIFIED_SC = UNIFIED_STEP / Math.SQRT2;                      // cube corners lie strictly on row planes y_1..y_6!
const INV_SQRT3 = 1 / Math.sqrt(3);
const INV_SQRT6 = 1 / Math.sqrt(6);

function unifiedRowY(line) {
  // line in 1..6 (bottom to top), strictly odd-symmetric: unifiedRowY(7 - k) === -unifiedRowY(k)
  return (line - 3.5) * UNIFIED_STEP + (line <= 3 ? -UNIFIED_SEP : UNIFIED_SEP);
}

function rotX3D([x, y, z], alpha) {
  if (!alpha) return [x, y, z];
  const ca = Math.cos(alpha), sa = Math.sin(alpha);
  return [x, y * ca - z * sa, y * sa + z * ca];
}

function unifiedCubeCorner(half, [c1, c2, c3], alpha = 0) {
  // Isometric embedding of {±1}³: 180° X-axis rotation maps Lower(c1,c2,c3) === Upper(c3,c2,c1) identically!
  const x = (c1 - 2 * c2 + c3) * INV_SQRT6 * UNIFIED_SC;
  const y = half * UNIFIED_YC + (c3 - c1) * Math.SQRT1_2 * UNIFIED_SC;
  const z = half * (c1 + c2 + c3) * INV_SQRT3 * UNIFIED_SC;
  return rotX3D([x, y, z], alpha);
}

const CUBE_SIGNS = Array.from({ length: 8 }, (_, v) => [
  (v & 1) ? 1 : -1,
  (v & 2) ? 1 : -1,
  (v & 4) ? 1 : -1,
]);

export function drawUnifiedHexagram(a, {
  bitsValue = 63,
  nextBitsValue = bitsValue,
  morphU = 0,
  rotateAngle = 0,
  focusMask = 0,
  deltaMask = 0,
  trackedLine = 0,
  showLabels = false,
} = {}) {
  // 1. Two rigid isometric {±1}³ binary trigram cubes & Shuogua 10 dual parity tetrahedra
  const offFront = Math.min(1, Math.hypot(Math.sin(a.orbitYaw), Math.sin(a.orbitPitch)) / 0.16);
  const loVal = bitsValue & 7;
  const hiVal = (bitsValue >> 3) & 7;

  if (a.flag('trails') && offFront > 0.02) {
    const cubeInk = 'rgba(127,127,127,' + (0.20 * offFront).toFixed(3) + ')';
    const tetraPosInk = 'rgba(228,170,113,' + (0.24 * offFront).toFixed(3) + ')';
    const tetraNegInk = 'rgba(131,186,217,' + (0.24 * offFront).toFixed(3) + ')';
    for (const [halfIdx, half] of [[-1, loVal], [1, hiVal]].entries()) {
      const sgn = halfIdx === 0 ? -1 : 1;
      const pts = CUBE_SIGNS.map(s => unifiedCubeCorner(sgn, s, rotateAngle));
      for (let i = 0; i < 8; i++) {
        for (let j = 0; j < i; j++) {
          const hd = ((i ^ j) & 1) + (((i ^ j) >> 1) & 1) + (((i ^ j) >> 2) & 1);
          if (hd === 1) a.line(pts[i], pts[j], cubeInk, 0.75);
          else if (hd === 2) {
            const pClass = (CUBE_SIGNS[i][0] * CUBE_SIGNS[i][1] * CUBE_SIGNS[i][2]) > 0;
            a.line(pts[i], pts[j], pClass ? tetraPosInk : tetraNegInk, 0.9);
          }
        }
      }
      // Active 3D trigram corner dot inside its binary cube + Shuogua 3 antipodal axis ray through cube center
      const center = rotX3D([0, sgn * UNIFIED_YC, 0], rotateAngle);
      const activeCorner = pts[half];
      const halfColor = halfIdx === 0 ? lowerInk : upperInk;
      a.line(center, activeCorner, halfColor, 1.5 * offFront);
      a.dot(activeCorner, Math.max(2.6, a.scale * 0.019) * offFront, halfColor, true);
    }
    // Outer vertical Stella-prism rails at the 6 star vertices (strictly at X in {-W, 0, +W}; never cross [-GAP, +GAP]!)
    const railInk = 'rgba(127,127,127,' + (0.16 * offFront).toFixed(3) + ')';
    for (const s of [1, -1]) {
      const yA = unifiedRowY(s > 0 ? 1 : 4), yB = unifiedRowY(s > 0 ? 3 : 6);
      const zBase = s * UNIFIED_W * INV_SQRT3, zApex = -2 * s * UNIFIED_W * INV_SQRT3;
      for (const [rx, rz] of [[-UNIFIED_W, zBase], [UNIFIED_W, zBase], [0, zApex]]) {
        a.line(rotX3D([rx, yA, rz], rotateAngle), rotX3D([rx, yB, rz], rotateAngle), railInk, 0.75);
      }
    }
  }

  // 2. Six rigid equilateral parity triangles (Lower 1..3 = T+ Male; Upper 4..6 = T- Female)
  for (let line = 1; line <= 6; line++) {
    const mask = 1 << (line - 1);
    const b0 = (bitsValue & mask) ? 1 : 0;
    const b1 = (nextBitsValue & mask) ? 1 : 0;
    const gap0 = b0 ? 0 : UNIFIED_GAP;
    const gap1 = rotateAngle ? gap0 : (b1 ? 0 : UNIFIED_GAP);
    const g = gap0 + (gap1 - gap0) * morphU;

    const y = unifiedRowY(line);
    const s = line <= 3 ? 1 : -1;
    const zBase = s * UNIFIED_W * INV_SQRT3;
    const zApex = -2 * s * UNIFIED_W * INV_SQRT3;

    const pL = rotX3D([-UNIFIED_W, y, zBase], rotateAngle);
    const pR = rotX3D([+UNIFIED_W, y, zBase], rotateAngle);
    const pA = rotX3D([0, y, zApex], rotateAngle);

    const focused = Boolean(focusMask & mask);
    const changed = Boolean(deltaMask & mask);
    const isTracked = trackedLine === line;
    const upperNow = rotateAngle > Math.PI * 0.5 ? line <= 3 : line > 3;
    const ink = (focused || isTracked) && a.flag('color')
      ? '#f3c37a'
      : a.flag('color')
        ? (upperNow ? upperInk : lowerInk)
        : null;
    const strokeW = focused || isTracked ? 3.8 : 2.8;

    if (g <= 1e-4) {
      a.line(pL, pR, ink, strokeW * 0.82);
      a.line(pL, pA, ink, strokeW);
      a.line(pA, pR, ink, strokeW);
    } else {
      const t = g / UNIFIED_W;
      const zGapV = zApex + (zBase - zApex) * t;
      const pVL = rotX3D([-g, y, zGapV], rotateAngle);
      const pVR = rotX3D([+g, y, zGapV], rotateAngle);
      const pBL = rotX3D([-g, y, zBase], rotateAngle);
      const pBR = rotX3D([+g, y, zBase], rotateAngle);
      a.line(pL, pBL, ink, strokeW * 0.82);
      a.line(pBR, pR, ink, strokeW * 0.82);
      a.line(pL, pVL, ink, strokeW);
      a.line(pVR, pR, ink, strokeW);
    }

    const onBit = rotateAngle || morphU < 0.5 ? Boolean(b0) : Boolean(b1);
    const dotR = Math.max(3.2, Math.min(7.2, a.scale * (focused ? 0.029 : 0.023)));
    a.dot(pA, dotR, ink, onBit);
    if ((focused || changed || isTracked) && a.flag('trails')) {
      a.ring(pA, (dotR + 3.5) / a.scale, '#f3c37a', focused ? 2.2 : 1.5);
    }
    if (showLabels && !rotateAngle) {
      a.label([-UNIFIED_W - 0.11, y, 0], String(line));
    }
  }
}

function unifiedPerspectiveStudy(a) {
  const current = pairAt(a.turn), next = pairAt(a.turn + 1);
  const carry = (a.turn & 1) === 1;
  const rotate = !carry && !current.complement;
  const progress = Math.max(0, Math.min(1, (a.phase - 0.16) / 0.74));
  const u = progress * progress * (3 - 2 * progress);
  const angle = rotate ? Math.PI * u : 0;

  const curVal = parseInt(current.word, 2);
  const nextVal = parseInt(next.word, 2);
  const tracked = current.number === 41 ? 5 : (current.number === 42 && (!carry || u === 0)) ? 2 : 0;

  drawUnifiedHexagram(a, {
    bitsValue: curVal,
    nextBitsValue: nextVal,
    morphU: rotate ? 0 : u,
    rotateAngle: angle,
    deltaMask: rotate ? 0 : (curVal ^ nextVal),
    trackedLine: tracked,
    showLabels: a.orbitPitch < 0.4 && Math.abs(Math.sin(a.orbitYaw)) < 0.35,
  });

  const display = u === 1 ? next : current;
  const dispVal = parseInt(display.word, 2);
  const loTri = NATIVE_TRIGRAMS[dispVal & 7];
  const hiTri = NATIVE_TRIGRAMS[(dispVal >> 3) & 7];
  const viewTag = Math.abs(a.orbitPitch - Math.PI / 2) < 0.14
    ? 'Star overhead · Two parity triangles'
    : Math.hypot(Math.sin(a.orbitYaw), Math.sin(a.orbitPitch)) < 0.08
      ? 'In the plane · Six lines'
      : 'Oblique view · Two trigram cubes';

  const action = carry
    ? 'Carry → pair ' + Math.ceil(next.number / 2)
    : rotate
      ? 'Half-turn in space'
      : 'Flip all six lines';

  a.label([0, 0.96, 0], display.number + ' · ' + display.name + ' · ' + display.gloss);
  a.caption(
    viewTag + ' · Upper ' + hiTri.sym + ' ' + hiTri.zh + ' (' + hiTri.en + ') / Lower ' + loTri.sym + ' ' + loTri.zh + ' (' + loTri.en + ')\n' +
    current.number + ' → ' + next.number + ' · ' + action
  );
}

// ---------------------------------------------------------------------------
// Shao Yong's Xiantian 64-Hexagram Circle-and-Square (伏羲六十四卦方圓圖, 11th c. / Leibniz 1703)
// - Shao Yong binary value: b1 (bottom line) = 2^5 (MSB root 兩儀), b6 (top line) = 2^0 (LSB leaf).
// - At Front View (0°, 0°): exact flat 2D Circle-and-Square diagram (left arc 32 復..63 乾 ascending 順,
//   right arc 31 姤..0 坤 descending 逆; inner 8×8 square Lower × Upper = 0..63).
// - Orbiting in 3D: Z lifts by centered Hamming weight (w - 3) * 0.14 into Pascal's 7-layer 6-cube
//   spindle (1-6-15-20-15-6-1), so all 32 Shuogua 3 complement diameters H <-> ~H intersect at (0,0,0)!
// ---------------------------------------------------------------------------
const shaoYongByVal = Array.from({ length: 64 }, (_, syVal) => {
  // syVal bits MSB..LSB are (b1, b2, b3, b4, b5, b6) -> top-to-bottom string is reversed!
  const b1To6 = syVal.toString(2).padStart(6, '0');
  const wordTB = [...b1To6].reverse().join('');
  const fig = hexagrams.find(h => h.word === wordTB);
  let weight = 0;
  for (const ch of b1To6) if (ch === '1') weight++;
  return { syVal, b1To6, wordTB, weight, fig };
});

function xiantianCirclePos(syVal) {
  // Left semicircle: syVal 32 (復, bottom-left) -> 63 (乾, top-left)
  // Right semicircle: syVal 31 (姤, top-right) -> 0 (坤, bottom-right)
  // Notice: circleAngle(syVal) + π === circleAngle(63 - syVal) mod 2π for ALL 0..63!
  let slot;
  if (syVal >= 32) {
    // 63 at top-left (slot 0.5 just left of +Y), descending CCW to 32 at bottom-left (slot 31.5)
    slot = 63 - syVal + 0.5;
    const theta = Math.PI / 2 + (slot / 32) * Math.PI;
    const z = (shaoYongByVal[syVal].weight - 3) * 0.135;
    return [0.92 * Math.cos(theta), 0.92 * Math.sin(theta), z];
  }
  // 31 at top-right (slot 0.5 right of +Y), descending CW to 0 at bottom-right (slot 31.5)
  slot = 31 - syVal + 0.5;
  const theta = Math.PI / 2 - (slot / 32) * Math.PI;
  const z = (shaoYongByVal[syVal].weight - 3) * 0.135;
  return [0.92 * Math.cos(theta), 0.92 * Math.sin(theta), z];
}

function xiantianSquarePos(syVal) {
  // 8x8 Fangtu inside the circle: row = Lower Trigram (syVal >> 3), col = Upper Trigram (syVal & 7)
  // Classical orientation: 乾 (7,7) at bottom-right / top-left; centered smoothly in [-0.46, +0.46]^2
  const lo = (syVal >> 3) & 7;
  const up = syVal & 7;
  const x = ((up - 3.5) / 3.5) * 0.44;
  const y = ((lo - 3.5) / 3.5) * 0.44;
  const z = (shaoYongByVal[syVal].weight - 3) * 0.135;
  return [x, y, z];
}

function drawXiantianCircleSquare(a, ask = null) {
  const syVal = ask ? askedVal(ask, a) : ((a.turn % 64) + 64) % 64;
  const oppVal = 63 ^ syVal;
  const cur = shaoYongByVal[syVal];
  const opp = shaoYongByVal[oppVal];

  const quietLine = 'rgba(127,127,127,0.22)';
  const midLine = 'rgba(127,127,127,0.36)';

  // 1. Subtle Shuogua 3 complement chords pinching through (0,0,0) when Trails enabled
  if (a.flag('trails')) {
    for (let k = 0; k < 32; k += 2) {
      a.line(xiantianCirclePos(k), xiantianCirclePos(63 ^ k), 'rgba(127,127,127,0.11)', 0.65);
    }
  }

  // 2. Outer 64-node Xiantian Circle (Left Yang arc 32..63 順, Right Yin arc 31..0 逆)
  for (let v = 32; v < 63; v++) a.line(xiantianCirclePos(v), xiantianCirclePos(v + 1), upperInk, 1.1);
  for (let v = 0; v < 31; v++) a.line(xiantianCirclePos(v), xiantianCirclePos(v + 1), lowerInk, 1.1);
  // Midpoint carry jump 31 (姤 011111) -> 32 (復 100000) and wrap 63 -> 0
  a.line(xiantianCirclePos(31), xiantianCirclePos(32), quietLine, 0.9);
  a.line(xiantianCirclePos(63), xiantianCirclePos(0), quietLine, 0.9);

  // 3. Inner 8x8 Xiantian Binary Square (Lower Trigram x Upper Trigram)
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 7; c++) {
      a.line(xiantianSquarePos((r << 3) | c), xiantianSquarePos((r << 3) | (c + 1)), quietLine, 0.7);
      a.line(xiantianSquarePos((c << 3) | r), xiantianSquarePos(((c + 1) << 3) | r), quietLine, 0.7);
    }
  }
  // Main diagonal of the 8x8 square = the 8 pure doubled trigrams (坤..乾)
  for (let d = 0; d < 7; d++) {
    a.line(xiantianSquarePos((d << 3) | d), xiantianSquarePos(((d + 1) << 3) | (d + 1)), midLine, 1.1);
  }

  for (let v = 0; v < 64; v++) {
    const isCur = v === syVal, isOpp = v === oppVal;
    const cPos = xiantianCirclePos(v);
    const sPos = xiantianSquarePos(v);
    const col = isCur ? '#f3c37a' : isOpp ? lowerInk : (v >= 32 ? upperInk : quietLine);
    a.dot(cPos, isCur ? 5.2 : isOpp ? 3.6 : 1.9, col, shaoYongByVal[v].weight >= 3 || isCur);
    a.dot(sPos, isCur ? 4.8 : isOpp ? 3.2 : 1.6, col, (v >> 3) === (v & 7) || isCur);
  }

  // Active antipodal Shuogua 3 diameter passing straight through the 3D origin (0, 0, 0)!
  const pCurC = xiantianCirclePos(syVal), pOppC = xiantianCirclePos(oppVal);
  const pCurS = xiantianSquarePos(syVal);
  a.line(pCurC, pOppC, '#f3c37a', 2.0);
  a.line(pCurC, pCurS, 'rgba(243,195,122,0.55)', 1.2);
  a.dot([0, 0, 0], 3.4, '#f3c37a', syVal === 32 || syVal === 0);
  if (a.flag('trails')) {
    a.ring(pCurC, 0.068, '#f3c37a', 2.0);
    a.ring(pCurS, 0.054, '#f3c37a', 1.7);
  }

  const loTri = NATIVE_TRIGRAMS[(syVal >> 3) & 7];
  const upTri = NATIVE_TRIGRAMS[syVal & 7];
  if (!(ask && ask.plain)) a.label([0, 1.05, 0], cur.fig.number + ' · ' + cur.fig.name + ' · ' + cur.fig.gloss + '   (' + syVal.toString(2).padStart(6, '0') + ')');
  if (ask) a.caption(ask.words(syVal));
  else a.caption(
    'Lower ' + loTri.sym + ' ' + loTri.zh + ' × Upper ' + upTri.sym + ' ' + upTri.zh + ' · ' +
    'Opposite through zero: ' + opp.fig.number + ' ' + opp.fig.name + ' (' + oppVal.toString(2).padStart(6, '0') + ')'
  );
}

// Shared Do–Re–Mi ensemble sonifier for 64-hexagram sequences:
//   Lower trigram -> Do-Re-Mi bass harp chord, Upper trigram -> treble harp/bell degree,
//   Turnover/Complement/Carry -> stomp + bell + clap + vocal breath!
function sonifyHexagramSequenceTurn(figure, prevFigure, turn, sound) {
  const val = parseInt(figure.word, 2);
  const prevVal = prevFigure ? parseInt(prevFigure.word, 2) : val;
  const diff = val ^ prevVal;
  const loDeg = NATIVE_TRIGRAMS[val & 7].degree;
  const hiDeg = NATIVE_TRIGRAMS[(val >> 3) & 7].degree;
  const isPairCarry = (turn & 1) === 0 && turn > 0;
  const isComplement = diff === 63;

  if (turn === 0 || isPairCarry) {
    sound.playStomp({ velocity: turn === 0 ? 0.85 : 0.68, pan: 0 });
  } else {
    sound.playClap({ velocity: isComplement ? 0.72 : 0.50, pan: -0.16 });
  }
  sound.playHarp({ degree: loDeg, octave: -1, pluckPos: 0.34, velocity: 0.72, pan: -0.28 });
  setTimeout(() => {
    sound.playHarp({ degree: hiDeg, octave: 0, pluckPos: 0.26, velocity: 0.76, pan: 0.28 });
  }, 45);
  if (isComplement || turn === 0 || figure.number === 1 || figure.number === 2 || figure.number === 63 || figure.number === 64) {
    sound.playBell({ degree: hiDeg, octave: 0, velocity: 0.70, pan: 0.12, decay: 2.1 });
  }
  if (figure.number === 1 || figure.number === 24 || figure.number === 42 || figure.number === 64) {
    sound.playVoice({ degree: hiDeg > 7 ? 1 : hiDeg, octave: 0, duration: 0.48, velocity: 0.50, pan: 0 });
  }
}


// First questions: alts of the circle (how old, which note) and of the twelve turns (which month).
// The lit figure is the answer; a click gives your own; when the turn advances it goes back to stepping.
function askedState(period, words, pick, sounded) {
  const ask = {period, at: null, turn: -1, words};
  ask.n = turn => (ask.at !== null && turn === ask.turn) ? ask.at : ((turn % period) + period) % period;
  ask.click = (ev, sound) => {
    const best = pick(ev);
    if (best < 0) return false;
    ask.at = best; ask.turn = ev.turn;
    if (sounded && sound && sound.playHarp) sound.playHarp({degree: best + 1, octave: 0, pluckPos: 0.29, velocity: 0.75, pan: 0});
    return true;
  };
  return ask;
}
function askedAt(ask, a) {
  if (ask.at !== null && a.turn !== ask.turn) ask.at = null;
  return ask.n(a.turn);
}
// The circle counts a figure's lines from the bottom as the highest place; the trigram table counts the bottom
// line as the lowest. REV3 turns one into the other, so the figure lit is the trigram named.
const REV3 = [0, 4, 2, 6, 1, 5, 3, 7];
const askedVal = (ask, a) => { const n = askedAt(ask, a); return ask.note ? REV3[n] * 9 : n; };
function nearest(ev, pts) {
  let best = -1, bd = Infinity;
  pts.forEach(([p, i]) => { const q = ev.projectPoint(p), d = Math.hypot(q[0] - ev.x, q[1] - ev.y); if (d < bd) { bd = d; best = i; } });
  return bd > 34 ? -1 : best;
}
const bits6 = n => n.toString(2).padStart(6, '0');
const ageAsk = askedState(64, v => v + ' · ' + bits6(v),
  ev => nearest(ev, shaoYongByVal.map((s, v) => [xiantianCirclePos(v), v])));
ageAsk.plain = true;
const SOLFEGE = ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Ti', 'Do'];
const noteAsk = askedState(8, v => {
  const t = NATIVE_TRIGRAMS[REV3[(v >> 3) & 7]];
  return SOLFEGE[t.degree - 1] + (t.degree === 8 ? ' (the octave)' : '') + ' · ' + t.en + ' ' + t.sym + ' · ' + (v >> 3 & 7).toString(2).padStart(3, '0');
}, ev => nearest(ev, [].concat(
  [0,1,2,3,4,5,6,7].map(d => [xiantianCirclePos(REV3[d] * 9), d]),
  [0,1,2,3,4,5,6,7].map(d => [xiantianSquarePos(REV3[d] * 9), d]))), true);
noteAsk.note = true;
const ORDINALS = ['First','Second','Third','Fourth','Fifth','Sixth','Seventh','Eighth','Ninth','Tenth','Eleventh','Twelfth'];
const monthAsk = askedState(seasons.length, turn => ORDINALS[((turn % 12) + 12) % 12] + ' of twelve · ' + seasonAt(turn).name + ' ' + seasonAt(turn).gloss + ' · ' + seasonAt(turn).word,
  ev => {
    const c = ev.projectPoint([MONTH_HUB, 0, 0]), dx = ev.x - c[0], dy = ev.y - c[1];
    if (Math.hypot(dx, dy) < 8) return -1;
    const ang = (Math.atan2(dx, -dy) + 2 * Math.PI) % (2 * Math.PI);
    return (Math.round(ang / (Math.PI / 6)) + 11) % 12;
  });

const shared={group:'I Ching and Hermetic Qabalah',objectOrbit:true,source:'The Chinese Cosmos · Aleister Crowley',sourceUrl:crowley};
export const studies=[
  voiced,
  {id:'iching-unified-perspective',title:'Six lines and two cubes · One rigid figure',group:'I Ching',period:64,
    startPaused:true,previewTurn:40,turnMs:2100,animateStep:true,figureAt:pairAt,draw:unifiedPerspectiveStudy,
    onSoundTurn:(turn,_cv,sound)=>sonifyHexagramSequenceTurn(pairAt(turn),pairAt((turn+63)%64),turn,sound),
    source:'Zhouyi · Shuogua 2, 3, 10 & Xugua',sourceUrl:'https://ctext.org/book-of-changes/shuo-gua',
    details:'One rigid figure in space holds both the six-line hexagram and two binary trigram cubes without morphing a coordinate. Lines 1–3 rest on the lower parity triangle (乾, 震, 坎, 艮) and lines 4–6 on the upper parity triangle (坤, 巽, 離, 兌). Seen straight on, they read as six flat bars; from above, as the six-pointed star of two tetrahedra; in depth, a single half-turn flips both the six bars and the two cube corners into their received partner.'},
  {id:'xiantian-circle-square',title:'Shao Yong · Circle, square, and six-cube',group:'I Ching',period:64,
    startPaused:true,previewTurn:32,turnMs:1400,animateStep:true,
    figureAt:turn=>shaoYongByVal[((turn%64)+64)%64].fig,
    wordAt:turn=>(((turn%64)+64)%64).toString(2).padStart(6,'0'),
    draw:drawXiantianCircleSquare,
    onSoundTurn(turn, clockVal, sound) {
      const syVal = ((turn % 64) + 64) % 64;
      const cur = shaoYongByVal[syVal];
      if (syVal === 0 || syVal === 32 || syVal === 63) {
        sound.playStomp({ velocity: 0.86, pan: 0 });
        sound.playBell({ degree: syVal === 63 ? 8 : 1, octave: 0, velocity: 0.80, pan: 0, decay: 2.3 });
        sound.playVoice({ degree: 1, octave: syVal === 63 ? 0 : -1, duration: 0.55, velocity: 0.54, pan: 0 });
      } else {
        sound.sonifyTurn({ id: 'xiantian' }, turn, BigInt(syVal), cur.b1To6);
      }
    },
    source:'Shao Yong · Xiantian Fangyuan Tu (11th c.) · Leibniz (1703)',sourceUrl:'https://ctext.org/book-of-changes/shuo-gua',
    details:'Shao Yong’s eleventh-century circle-and-square diagram, sent to Leibniz in 1701. With the bottom line as the first split (2⁵) and the top line as the last (2⁰), the inner 8×8 square counts from 000000 (坤) to 111111 (乾) while its diagonal holds the eight doubled trigrams; the outer ring parts into rising yang (復 → 乾) and returning yin (姤 → 坤). Seen straight on, the diagram is flat; turned in depth, Hamming weight lifts the sixty-four figures into the seven layers of a six-cube whose thirty-two complement chords all cross at zero.'},
  // An alt of Shao Yong's circle: the lit figure, counted 0 to 63, is the answer.
  {id:'first-question-how-old',title:'First question · How old are you?',group:'I Ching',period:64,
    startPaused:true,previewTurn:19,turnMs:1400,animateStep:true,
    wordAt:turn=>bits6(ageAsk.n(turn)),
    draw:a=>drawXiantianCircleSquare(a,ageAsk),onClick:ageAsk.click,
    source:'Shao Yong · Xiantian Fangyuan Tu (11th c.) · Leibniz (1703)',sourceUrl:'https://ctext.org/book-of-changes/shuo-gua',
    details:'An alt of Shao Yong’s circle and square. Each turn lights the next of the sixty-four figures as an answer, counted from 0 to 63, and the caption gives the number with its six bits. Click a figure on the circle to give your own.'},
  // An alt of the same circle: its eight doubled trigrams are the eight scale degrees.
  {id:'first-question-favourite-note',title:'First question · What is your favourite note?',group:'I Ching',period:8,
    startPaused:true,previewTurn:4,turnMs:1400,animateStep:true,
    figureAt:turn=>shaoYongByVal[REV3[noteAsk.n(turn)]*9].fig,
    wordAt:turn=>bits6(REV3[noteAsk.n(turn)]*9),
    draw:a=>drawXiantianCircleSquare(a,noteAsk),onClick:noteAsk.click,
    source:'Shao Yong · Xiantian Fangyuan Tu (11th c.) · Leibniz (1703)',sourceUrl:'https://ctext.org/book-of-changes/shuo-gua',
    details:'An alt of Shao Yong’s circle and square. The eight doubled trigrams are the eight scale degrees, Do to the octave. Each turn lights the next as an answer and the caption names it with its three bits. Click one of the eight to give your own and hear it.'},
  {...shared,id:'decrease-increase-crowley',title:'41 ⇄ 42 · Decrease and Increase',period:8,turnMs:1050,draw:reversal,
    details:'Turn the six lines of Decrease upside down and they become Increase, each point keeping its mark as it travels. Two stations light on the helical tree whenever the figure stands upright. Crowley’s table supplies the trigram stations; the helical tree is our spatial frame.'},
  {...shared,id:'i-ching-64',title:'The sixty-four figures · Atlas',period:64,turnMs:2600,reader:true,draw:atlas,
    onSoundTurn:(turn,_cv,sound)=>sonifyHexagramSequenceTurn(hexagrams[turn%64],hexagrams[(turn+63)%64],turn,sound),
    details:'All sixty-four figures in received order, lines counted upward from below: lower three for the inner trigram, upper three for the outer. In twenty-eight of the thirty-two pairs, one figure turns upside down to make its partner; in the four symmetric pairs, all six lines flip. Crowley’s table places the two trigrams on the helical tree.'},
  {id:'return-waxing-waning',title:'Return · Twelve waxing and waning turns',group:'I Ching',
    period:seasons.length,turnMs:1850,animateStep:true,draw:waxingWaning,figureAt:seasonAt,
    onSoundTurn(turn,_cv,sound){
      const fig=seasonAt(turn),val=parseInt(fig.word,2);
      let yangs=0;for(let i=0;i<6;i++)if(val&(1<<i))yangs++;
      sound.sonifyHexagramBeat({line:yangs===0?1:Math.min(7,yangs+1),bit:turn<6?1:0,changing:true,carry:yangs===6||yangs===0,downbeat:turn%6===0});
    },
    source:'Stanford Encyclopedia of Philosophy · The Yijing',sourceUrl:'https://plato.stanford.edu/archives/fall2020/entries/chinese-change/',
    details:'Twelve tidal figures trace full lines rising from below and yielding back from below. Five points step upward one place per turn while the topmost point arcs down to the bottom and flips its state—a six-place twisted ring counter modeling the classical twelve-month cycle within the sixty-four.'},
  // An alt of the twelve waxing and waning turns: the lit figure is the answer.
  {id:'first-question-which-month',title:'First question · Which month?',group:'I Ching',
    period:seasons.length,previewTurn:3,turnMs:1850,animateStep:true,draw:a=>waxingWaning(a,monthAsk),
    figureAt:turn=>seasonAt(monthAsk.n(turn)),onClick:monthAsk.click,
    source:'Stanford Encyclopedia of Philosophy · The Yijing',sourceUrl:'https://plato.stanford.edu/archives/fall2020/entries/chinese-change/',
    details:'An alt of the twelve waxing and waning turns. Each turn lights the next figure as an answer, first of twelve to twelfth, and the caption gives its six lines as bits. The traditional match of the twelve figures to calendar months is not asserted here. Click a place on the ring to give your own.'},
  {id:'king-wen-pairs',title:'Thirty-two pairs · One bit per pair',group:'I Ching',period:64,
    planar:true,startPaused:true,previewTurn:40,turnMs:1550,animateStep:true,figureAt:pairAt,draw:pairedSequence,
    onSoundTurn:(turn,_cv,sound)=>sonifyHexagramSequenceTurn(pairAt(turn),pairAt((turn+63)%64),turn,sound),
    source:'Zhouyi · Sequence of the Hexagrams',sourceUrl:'https://ctext.org/book-of-changes/xu-gua',
    details:'The received sequence gives thirty-two opening figures. One low place flips each opener into its partner—by a half-turn, or by flipping all six lines when a half-turn changes nothing—and on emptying, carries to the next pair. Gold follows line 5 of Decrease into line 2 of Increase.'},
  // An alt of Thirty-two pairs: the same figure and motions, with the Lean theorem's path to the ground drawn beside it.
  {id:'received-pair-law-unfolded',title:'Received pair law · Eight stations to the ground',group:'I Ching',period:LAW_PERIOD,
    planar:true,previewTurn:7,turnMs:1700,animateStep:true,draw:pairLawUnfolded,
    source:'archive/iching-lean-verification/lean-proof/LeanProof/Pairs.lean',
    details:'An alt of Thirty-two pairs. The Lean theorem received_pair_law says that in all thirty-two pairs the book’s second figure is the first one turned upside down, or with all six lines flipped when turning changes nothing. On the left is one path from that theorem down to what it stands on, eight stations: Hexagram, word, received, receivedAt, pairOpening, needsComplement, derivedPartner, and the law. Seven turns climb them on the first pair; then the law walks round the book, and each place is filled when the figure derived here is the one the book gives.'},
  {id:'king-wen-pairs-3d',title:'Thirty-two pairs · Double tetrahedron',group:'I Ching',period:64,
    startPaused:true,previewTurn:40,turnMs:1800,animateStep:true,figureAt:pairAt,draw:a=>pairedSequence(a,'tetrahedra'),
    onSoundTurn:(turn,_cv,sound)=>sonifyHexagramSequenceTurn(pairAt(turn),pairAt((turn+63)%64),turn,sound),
    source:'Zhouyi · Sequence of the Hexagrams',sourceUrl:'https://ctext.org/book-of-changes/xu-gua',
    details:'Place lines 1–3 on three edges meeting at one corner of a tetrahedron, their midpoints aligned with x, y, and z; a half-turn sends them to lines 6–4 on the dual tetrahedron. Open gaps mark broken lines. The book supplies the thirty-two pair openings; our construction supplies the edge assignment.'},
  {id:'hexagram-projection',title:'Six lines · The reading sightline',readingPitch,openingAt,objectOrbit:true,group:'I Ching',period:64,
    startPaused:true,previewTurn:0,turnMs:3700,stopOnLast:true,animateStep:true,figureAt:pairAt,draw:a=>pairedSequence(a,'projection'),
    onSoundTurn:(turn,_cv,sound)=>sonifyHexagramSequenceTurn(pairAt(turn),pairAt((turn+63)%64),turn,sound),
    source:'Zhouyi · received sequence',sourceUrl:'https://ctext.org/book-of-changes/xu-gua',
    details:'Fold each bar along two edges of a tetrahedral face so that sighting along (−1, −1, 2) flattens the bend into a straight horizontal line, with a gap at the joint for broken lines. Turn to the reading sightline to unfold the six bars from their two trigram stations on the helical tree; at figures 40 and 42, the upper trigram turns to compare the two halves row by row. The book supplies the pair order; the fold, sightline, and Crowley station map are our construction.'},
  {id:'king-wen-six-dots',title:'Six places · Received sequence',group:'I Ching',period:hexagrams.length,
    turnMs:2450,animateStep:true,figureAt:receivedFigure,draw:kingWen,
    onSoundTurn:(turn,_cv,sound)=>sonifyHexagramSequenceTurn(receivedFigure(turn),receivedFigure(turn-1),turn,sound),
    source:'Zhouyi · received text',sourceUrl:'https://ctext.org/book-of-changes',
    details:'Six places numbered from below—open for broken, full for solid—walk all sixty-four figures in received order. Gold rings mark every place that flips on the turn.'},
  {id:'king-wen-nested-spheres',title:'Nested spheres · Received sequence',group:'I Ching',period:hexagrams.length,
    turnMs:2450,animateStep:true,figureAt:receivedFigure,draw:nestedKingWen,
    onSoundTurn:(turn,_cv,sound)=>sonifyHexagramSequenceTurn(receivedFigure(turn),receivedFigure(turn-1),turn,sound),
    source:'Zhouyi · received text',sourceUrl:'https://ctext.org/book-of-changes',
    details:'Read the lower trigram on the inner sphere and the upper trigram on the outer sphere: three axis signs (±x, ±y, ±z) pick one cube corner on each shell. Rings mark the lines that flip from figure to figure; passing from 64 back to 1 lights a carry on the third outer shell at radius 4.'}
];
