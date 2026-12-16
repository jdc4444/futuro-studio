import {active as CELL_ACTIVE,expected as CELL_EXPECTED,sig as CELL_SIG,CELL_STEPS,CELL_COUNT} from './film-cells-data.js';
// Live reconstructions of the film archive. Captions retain their individual sources.
// A turn and its fractional phase are the only time inputs. The archived frame buffers
// and film assets are never requested. All geometry is submitted to the shared camera.
const TAU = 2 * Math.PI;
const origin = [0,0,0];
const unit = p => { const n = Math.hypot(...p) || 1; return p.map(x => x / n); };
const mix = (x,y,t) => x+(y-x)*t;
const blend = (a,b,t) => a.map((x,k) => mix(x,b[k],t));
const clip = x => Math.max(0,Math.min(1,x));
function smooth(a,b,x) { const t=clip((x-a)/(b-a)); return t*t*(3-2*t); }
function sample(times, values, t) {
  let i=1; while (i<times.length-1 && t>times[i]) i++;
  return mix(values[i-1],values[i],clip((t-times[i-1])/(times[i]-times[i-1])));
}
const material = alpha => 'rgba(127,127,127,'+clip(alpha)+')';
const shortTimes = [0,1.92,4.55,5.10,5.38,7.18,8.13,10.63,11.60,16.63,17.85,18.35,19.01,19.52,19.70];
const longTimes = [0,1.92,5.05,6.95,7.3,9.1,11.5,14,16.43,23.1,29.65,30.35,31.05,31.85,32];
const canon = [
 [0,'Dao De Jing · 42','道','The Dao'],
 [.3,'Dao De Jing · 42','道生一','The Dao gives rise to one.'],
 [4.76,'Dao De Jing · 42','一生二','One gives rise to two.'],
 [8.13,'Dao De Jing · 42','二生三','Two gives rise to three.'],
 [11.6,'Dao De Jing · 42','三生萬物','Three gives rise to all things.'],
 [18.7,'Dao De Jing · 42','道','The Dao']
];
function regular(n,phase=0,r=1) {
 return Array.from({length:n},(_,i)=>{const a=Math.PI/2 + phase - TAU*i/n;return [r*Math.cos(a),r*Math.sin(a),0]});
}
function stroke(api,pts,closed=true,ink=null,width=1.4){
 if(!api.flag('edges')||pts.length<2)return;
 for(let i=1;i<pts.length;i++)api.line(pts[i-1],pts[i],ink,width);
 if(closed)api.line(pts.at(-1),pts[0],ink,width);
}
function softDot(api,p,r=3){api.dot(p,r);}
function disc(api,r,level,iris,grain){
 const pts=regular(64,0,r);
 if(level>.001&&api.flag('faces')){
   const ink=level>=.999?null:material(level);
   if(!iris||level>=.999)api.face(pts,ink);
   else for(let i=0;i<pts.length;i++){
      const j=(i+1)%pts.length, scale=(1-level)*.986;
      api.face([pts[i],pts[j],pts[j].map(x=>x*scale),pts[i].map(x=>x*scale)],null);
   }
 }
 stroke(api,pts,true,null,1.5);
 if(!api.flag('edges')&&!api.flag('faces'))softDot(api,origin);
 if(grain&&level>.2&&api.flag('grain')) {
   // Material-bound samples retain identity throughout the pullback.
   for(let i=1;i<=99;i++){
     const a=i*2.3999632297,rr=r*Math.sqrt(i/101),x=rr*Math.cos(a),y=rr*Math.sin(a);
     api.dot([x,y,.006],.55,material(.8),true);
   }
 }
}
const bounds = [[3,11.60,12.32],[4,12.85,13.49],[5,13.98,14.53],[6,14.98,15.35],
 [7,15.61,15.90],[8,16.08,16.28],[9,16.40,16.57],[10,16.62,16.76],[11,16.8,16.92]];
let frame=Math.round(16.92*60);
for(let n=12;n<=64;n++){const span=n<24?2:1;bounds.push([n,frame/60,(frame+span)/60]);frame+=span}
function familyPhase(n){
 return -(n%2?0:Math.PI/n) - ({3:0,4:5,5:17,6:-6}[n]??8*Math.sin(n*2.4))*Math.PI/180;
}
function centered(points){
 let area=0,x=0,y=0;
 for(let i=0;i<points.length;i++){const a=points[i],b=points[(i+1)%points.length],c=a[0]*b[1]-a[1]*b[0];area+=c;x+=(a[0]+b[0])*c;y+=(a[1]+b[1])*c}
 return points.map(p=>[p[0]-x/(3*area),p[1]-y/(3*area),0]);
}
const pairs=new Map();
function polygonPair(n,kind){
 const key=kind+n; if(pairs.has(key))return pairs.get(key);
 const radial=kind!=='polar', a=regular(n,radial?familyPhase(n):-(n%2?0:Math.PI/n));
 const b=regular(n+1,radial?familyPhase(n+1):-(n%2?Math.PI/(n+1):0));
 let source,target;
 if(kind==='minkowski' || kind==='fourth' && n>3){
   // Sort all edge-normal events. Between events both polygons have a unique support vertex.
   const breaks=[];
   for(const poly of [a,b])for(let j=0;j<poly.length;j++){
      const v=poly[j],w=poly[(j+1)%poly.length]; breaks.push((Math.atan2(w[0]-v[0],v[1]-w[1])+TAU)%TAU);
   }
   breaks.sort((x,y)=>x-y); source=[];target=[];
   function support(poly,angle){let best=-Infinity,point=poly[0];for(const p of poly){const val=p[0]*Math.cos(angle)+p[1]*Math.sin(angle);if(val>best){best=val;point=p}}return point}
   for(let i=0;i<breaks.length;i++){const w=((breaks[i]+(breaks[i+1]??breaks[0]+TAU))/2);source.push(support(a,w));target.push(support(b,w))}
 } else if(kind==='polar'){
   source=n%2?[...a,a[0]]:[blend(a.at(-1),a[0],.5),...a];target=b;
 } else {
   // The original split minimizes total squared displacement of a cyclic correspondence.
   // Minimize for n<=8, where individual corners are legible, then split the closing edge.
   let best=Infinity;const splits=n===3?[2]:n>8?[n-1]:a.map((_,i)=>i);
   for(const j of splits){const from=[...a.slice(0,j+1),blend(a[j],a[(j+1)%n],.5),...a.slice(j+1)];
     for(let shift=0;shift<b.length;shift++){let error=0;for(let k=0;k<b.length;k++){const q=b[(k+shift)%b.length];error+=(q[0]-from[k][0])**2+(q[1]-from[k][1])**2}
       if(error<best){best=error;source=from;target=b.map((_,k)=>b[(k+shift)%b.length])}
     }
   }
 }
 const result=[source,target];pairs.set(key,result);return result;
}
function polygon(api,time,kind){
 const [n,a,b]=bounds.find(row=>time<=row[2])||bounds.at(-1),u=smooth(a,b,time);
 const [from,to]=polygonPair(n,kind);
 let pts=from.map((p,i)=>blend(p,to[i],u));
 if(kind==='edge'||kind==='fourth')pts=centered(pts);
 stroke(api,pts);
 if(kind!=='polar'&&n>=4&&n<7&&api.flag('edges')){
   const p=regular(n,familyPhase(n));const links={4:[[0,2]],5:[[2,4],[2,0]],6:[[0,2],[2,4],[4,0]]}[n];
   for(const [i,j] of links)api.line(p[i],p[j],material(.42*(1-u)),.9);
 }
 if(n<7 || !api.flag('edges'))for(const p of pts)softDot(api,p,n<5?2.5:1.15);
}
function dyadic(api,progress){
 const growth=Math.min(progress,.9999)*6,level=Math.floor(growth),n=3*(2**level);
 const u=smooth(0,1,growth-level), old=regular(n),fine=regular(n*2);
 const points=old.flatMap((p,i)=>[p,blend(blend(p,old[(i+1)%n],.5),fine[2*i+1],u)]);
 stroke(api,points); if(n<12||!api.flag('edges'))points.forEach(p=>softDot(api,p,1.8));
}
// A triangular excitable lattice, seeded at all three corners. Only edge-neighbors
// can propagate activity. A seeded sequence replaces NumPy's offline random stream.
let cellModel;
function cells(){
 if(cellModel)return cellModel;
 const res=20,triangle=regular(3),positions=[],faces=[],v=new Map(),neighbors=[];
 for(let i=0;i<=res;i++)for(let j=0;j<=res-i;j++){
   v.set(i+','+j,positions.length);
   positions.push([0,1,2].map(k=>(triangle[0][k]*(res-i-j)+i*triangle[1][k]+j*triangle[2][k])/res));
 }
 const at=(i,j)=>v.get(i+','+j);
 for(let i=0;i<res;i++)for(let j=0;j<res-i;j++){
   faces.push([at(i,j),at(i+1,j),at(i,j+1)]);
   if(i+j<res-1)faces.push([at(i+1,j),at(i+1,j+1),at(i,j+1)]);
 }
 const es=new Map();
 faces.forEach((face,id)=>{neighbors[id]=[];face.forEach((a,j)=>{const b=face[(j+1)%3],edge=a<b?a+','+b:b+','+a;
    if(es.has(edge)){const peer=es.get(edge);neighbors[id].push(peer);neighbors[peer].push(id)}else es.set(edge,id);
 })});
 const centers=faces.map(f=>[0,1,2].map(k=>f.reduce((s,i)=>s+positions[i][k],0)/3));
 const seeds=triangle.map(q=>centers.reduce((k,p,i)=>Math.hypot(p[0]-q[0],p[1]-q[1])<Math.hypot(centers[k][0]-q[0],centers[k][1]-q[1])?i:k,0));
 const states=[],len=faces.length;let age=new Uint8Array(len),rng=42006;
 function rand(){rng=(Math.imul(rng,1664525)+1013904223)>>>0;return rng/4294967296}
 const latency=Array.from({length:len},()=>rand()>.55?7:4);
 for(let g=0;g<88;g++){
   if(g<=4&&g%2===0)age[seeds[g/2]]=1;
   states.push(age);
   const next=new Uint8Array(len);
   for(let i=0;i<len;i++){if(age[i])next[i]=age[i]<latency[i]?age[i]+1:0;
     else if(neighbors[i].some(j=>age[j]===1)&&rand()<.86)next[i]=1;}
   age=next;
 }
 return cellModel={positions,faces,centers,states};
}
function localGrowth(api,u){
 const m=cells(),g=Math.min(87,Math.floor(87*u)),state=m.states[g];
 for(let i=0;i<state.length;i++){const age=state[i]; if(!age||age>1&&!api.flag('trails'))continue;
   const color=age===1?null:material(.38/age);
   const p=m.centers[i];api.dot(p,age===1?1.8:1,color);
   if(age===1 && api.flag('faces'))api.face(m.faces[i].map(k=>m.positions[k]),material(.2));
 }
}
const tetBase=regular(3,0,Math.sqrt(8/9)).map(p=>[p[0],p[1],1/3]).concat([[0,0,-1]]);
const layers=[{v:tetBase,f:[[0,1,2],[0,2,3],[1,3,2],[0,3,1]]}];
function tetLevel(depth){
 while(layers.length<=depth){const prev=layers.at(-1),v=prev.v.slice(),f=[],known=new Map();
   function mid(i,j){const key=i<j?i+','+j:j+','+i;if(known.has(key))return known.get(key);
     const k=v.length;v.push(unit(blend(v[i],v[j],.5)));known.set(key,k);return k}
   for(const [a,b,c] of prev.f){const x=mid(a,b),y=mid(b,c),z=mid(c,a);f.push([a,x,z],[b,y,x],[c,z,y],[x,y,z])}
   layers.push({v,f});
 }
 return layers[depth];
}
function facets(api,u,cuts){
 const depth=Math.min(3,Math.floor(smooth(.12,.88,u)*4)),model=tetLevel(depth);
 const unfold=smooth(.02,.32,u),rot=api.flag('camera') ? .78*Math.sin(Math.PI*u) : 0;
 const ps=model.v.map(([x,y,z])=>[x*Math.cos(rot)+z*Math.sin(rot)*unfold,y,unfold*(z*Math.cos(rot)-x*Math.sin(rot))]);
 const edges=new Set();
 for(const face of model.f){for(let i=0;i<3;i++){const a=face[i],b=face[(i+1)%3],key=a<b?a+','+b:b+','+a;
   if(api.flag('edges')&&!edges.has(key)){api.line(ps[a],ps[b],material(.45),.85);edges.add(key)}}
   if(api.flag('faces')){const p=ps[face[0]]; const value=api.flag('shading') ? .10+.18*Math.max(0,p[2]) : .1;api.face(face.map(i=>ps[i]),material(value))}
 }
 ps.forEach(p=>softDot(api,p,depth<2?2.4:1.1));
 if(cuts&&api.flag('edges')&&u>.4&&u<.89){for(const tilt of [-.6,.1,.9]){const r=.86;stroke(api,regular(20,0,r).map(([x,y])=>[x,y*Math.cos(tilt),y*Math.sin(tilt)]),true,material(.48),.8)}}
}
const netNodes=[[0,0],[-.34,.03],[.31,-.12],[.01,-.38],[.03,.37],[-.67,-.08],[-.55,.31],[-.31,-.38],[-.14,-.68],[.25,-.59],[.58,-.34],[.73,.01],[.44,.25],[.31,.58],[-.28,.61]];
const netEdges=[[0,1],[0,2],[0,3],[0,4],[1,5],[1,6],[1,7],[3,7],[7,8],[3,9],[2,9],[2,10],[10,11],[2,12],[12,11],[4,12],[4,13],[4,14],[6,14]];
function mirrorField(api,t){
 const s=api.flag('camera')?Math.exp(mix(Math.log(4),Math.log(.9),smooth(.02,.9,t))):.95;
 function network(x,y,scale,depth){const pts=netNodes.map(([a,b])=>[x+a*scale,y-b*scale,0]);
   if(api.flag('edges'))for(const [a,b] of netEdges)if(Math.hypot(...pts[a])<1.1&&Math.hypot(...pts[b])<1.1)api.line(pts[a],pts[b],depth?material(.5):null,depth?.6:1.2);
   pts.forEach(p=>{if(Math.hypot(...p)<1.05){softDot(api,p,depth?1:3);if(!depth)network(p[0],p[1],scale*.121,1)}});
 }
 network(0,0,s,0);
}

const tracks={"Wang Bi":[[2.25,"Wang Bi · gloss on 42","由無乃一","From nonbeing comes one."],[4.76,"Wang Bi · gloss on 42","有言有一，非二如何","Speech and one. Is that not two?"],[8.13,"Wang Bi · gloss on 42","有一有二，遂生乎三","With one and two, three arises."],[11.6,"Dao De Jing · 42","三生萬物","Three gives rise to all things."]],"Liu Hui":[[12,"Liu Hui · Nine Chapters I","割之彌細","The finer the cuts,"],[13.8,"Liu Hui · Nine Chapters I","所失彌少","the less is lost."],[15.4,"Liu Hui · Nine Chapters I","割之又割","Cut and cut again."],[16.78,"Liu Hui · Nine Chapters I","與圓周合體","It coincides with the circle."],[18.7,"Dao De Jing · 42","道","The Dao"]],"Zhuangzi":[[2.25,"Zhuangzi · chapter 2","既已謂之一矣","We have already called it one."],[4.76,"Zhuangzi · chapter 2","一與言為二","One and the word make two."],[8.13,"Zhuangzi · chapter 2","二與一為三","Two and one make three."],[11.6,"Zhuangzi · chapter 2","自此以往","From here on,"],[13.4,"Zhuangzi · chapter 2","巧歷不能得","even a master loses count."],[16,"Dao De Jing · 42","三生萬物","Three gives rise to all things."]],"returning":[[0.3,"Diogenes Laertius · Lives  ·  VIII.25","ἀρχὴν μὲν ἁπάντων μονάδα","The monad is the origin of all."],[4,"Diogenes Laertius · Lives  ·  VIII.25","ἐκ δὲ τῶν ἀριθμῶν τὰ σημεῖα","From numbers come points."],[5.91,"Diogenes Laertius · Lives  ·  VIII.25","ἐκ δὲ τούτων τὰς γραμμάς","From these come lines."],[8.19,"Diogenes Laertius · Lives  ·  VIII.25","ἐξ ὧν τὰ ἐπίπεδα σχήματα","From lines come plane figures."],[11.6,"Nicholas of Cusa · On Learned Ignorance  ·  I.3","quanto inscripta plurium angulorum fuerit","The more angles the inscribed figure has,"],[14.12,"Nicholas of Cusa · On Learned Ignorance  ·  I.3","tanto similior circulo","the more it resembles the circle."],[16.72,"G. W. F. Hegel · Science of Logic  ·  Affirmative Infinity","die sich erreicht habende Linie","the line that has reached itself"],[19.08,"Heart Sutra · Xuanzang  ·  T251","色即是空","Form itself is emptiness."],[20.71,"Heart Sutra · Xuanzang  ·  T251","空即是色","Emptiness itself is form."],[23.63,"Euclid · Elements  ·  I, Definitions","σημεῖόν ἐστιν, οὗ μέρος οὐθέν","A point has no parts."],[25.71,"Euclid · Elements  ·  I, Definitions","γραμμῆς δὲ πέρατα σημεῖα","The ends of a line are points."],[27.83,"Euclid · Elements  ·  I, Definitions","ἐπιφανείας δὲ πέρατα γραμμαί","The bounds of a surface are lines."],[31.31,"Liu Hui · Nine Chapters  ·  I, Circular Field","割之彌細","The finer the cuts,"],[33.35,"Liu Hui · Nine Chapters  ·  I, Circular Field","所失彌少","the less is lost."],[34.94,"Liu Hui · Nine Chapters  ·  I, Circular Field","割之又割","Cut and cut again."],[36.55,"Liu Hui · Nine Chapters  ·  I, Circular Field","與圓周合體","It coincides with the circle."],[38.48,"Mathematical reading · Sets and figures","|∅| = 0","The empty set has no members."],[39.88,"Mathematical reading · Sets and figures","|{∅}| = 1","The set containing it has one."],[43.41,"Mathematical reading · Sets and figures","P","One point."],[45.25,"Mathematical reading · Sets and figures","A ─── B","Two endpoints determine a segment."],[47.57,"Mathematical reading · Sets and figures","A, B, C","Three vertices bound a triangle."],[50.99,"Mathematical reading · Polygonal limit","n = 3, 6, 12, 24, …","Each cut doubles the side count."],[53.3,"Mathematical reading · Polygonal limit","n → ∞       1/n → 0","Each side spans less of a turn."],[55.34,"Mathematical reading · Circle inversion","r′ = R²/r","The circle at radius R stays fixed."],[56.96,"Mathematical reading · Circle inversion","0 ↔ ∞","The center exchanges with infinity."],[58.55,"Diogenes Laertius · Lives  ·  VIII.25","μονάδα","the monad"]],"anglefinal":[[0.64,"Gauḍapāda · Kārikā  I.29","anantamātraḥ","of infinite measure"],[3.06,"Sextus Empiricus · Against the Physicists  II.277–282","τὸ σημεῖον","The point."],[5.17,"Sextus Empiricus · Against the Physicists  II.277–282","κατὰ τὴν δυάδα ἡ γραμμή","The line corresponds to two."],[8.19,"Sextus Empiricus · Against the Physicists  II.277–282","τὸ δὲ ἐπίπεδον κατὰ τὴν τριάδα","The plane figure to three."],[11.54,"Nicholas of Cusa · De theologicis complementis  §5","plurium fuerit angulorum","the more angles it has"],[14.3,"Nicholas of Cusa · De theologicis complementis  §5","tanto similior circulo","the more it resembles a circle"],[16.69,"Nicholas of Cusa · De theologicis complementis  §5","est infinitorum angulorum","it has infinitely many angles"],[18.58,"Nicholas of Cusa · De theologicis complementis  §5","nullum angulum in eo reperis","you find no angle in it"],[21.1,"The Hebrew prophetess · Christianos  ·  VI.v.6","Τὸ ἕν","The one"],[24.55,"The Hebrew prophetess · Christianos  ·  VI.v.6","γίνεται δύο","becomes two,"],[27.53,"The Hebrew prophetess · Christianos  ·  VI.v.6","καὶ τὰ δύο γʹ","and the two, three."],[30.32,"The Hebrew prophetess · Christianos  ·  VI.v.6","καὶ τοῦ τρίτου","And from the third,"],[32.65,"The Hebrew prophetess · Christianos  ·  VI.v.6","τὸ ἓν τέταρτον","the one is fourth."],[34.89,"The Hebrew prophetess · Christianos  ·  VI.v.6","ἓν δύο ἕν","One, two, one."],[36.9,"Emerald Tablet · Latin witness  ·  Arundel 164","quod est superius","what is above"],[39.09,"Emerald Tablet · Latin witness  ·  Arundel 164","est sicut quod est inferius","is like what is below"],[41.61,"Māṇḍūkya Upaniṣad · Verse 1","oṃ","Om"],[43.25,"Māṇḍūkya Upaniṣad · Verse 1","bhūtaṃ bhavad bhaviṣyat","Past, present, future."],[45.53,"Māṇḍūkya Upaniṣad · Verses 8–12  ·  correspondences","A","Waking"],[47.85,"Māṇḍūkya Upaniṣad · Verses 8–12  ·  correspondences","U","Dreaming"],[50.06,"Māṇḍūkya Upaniṣad · Verses 8–12  ·  correspondences","M","Dreamless sleep"],[52.24,"Māṇḍūkya Upaniṣad · Verses 8–12  ·  correspondences","amātraś caturthaḥ","The fourth is without measure."],[54.5,"Gauḍapāda · Kārikā  I.27","ādir madhyam antas","Beginning, middle, end."],[56.72,"Gauḍapāda · Kārikā  I.29","amātraḥ","without measure"]],"angles":[[0.64,"Gauḍapāda · Kārikā  I.29","anantamātraḥ","of infinite measure"],[3.06,"Sextus Empiricus · Against the Physicists  II.277–282","τὸ σημεῖον","The point."],[5.17,"Sextus Empiricus · Against the Physicists  II.277–282","κατὰ τὴν δυάδα ἡ γραμμή","The line corresponds to two."],[8.19,"Sextus Empiricus · Against the Physicists  II.277–282","τὸ δὲ ἐπίπεδον κατὰ τὴν τριάδα","The plane figure to three."],[11.54,"Nicholas of Cusa · De theologicis complementis  §5","plurium fuerit angulorum","the more angles it has"],[14.3,"Nicholas of Cusa · De theologicis complementis  §5","tanto similior circulo","the more it resembles a circle"],[16.69,"Nicholas of Cusa · De theologicis complementis  §5","est infinitorum angulorum","it has infinitely many angles"],[18.58,"Nicholas of Cusa · De theologicis complementis  §5","nullum angulum in eo reperis","you find no angle in it"],[21.1,"Maria, reported by Christianos · Patai translation  ·  p. 66","","One becomes two,"],[26.21,"Maria, reported by Christianos · Patai translation  ·  p. 66","","two becomes three,"],[29.25,"Maria, reported by Christianos · Patai translation  ·  p. 66","","and by means of the third and fourth"],[32.45,"Maria, reported by Christianos · Patai translation  ·  p. 66","","achieves unity;"],[34.57,"Maria, reported by Christianos · Patai translation  ·  p. 66","","thus two are but one."],[36.9,"Emerald Tablet · Latin witness  ·  Arundel 164","quod est superius","what is above"],[39.09,"Emerald Tablet · Latin witness  ·  Arundel 164","est sicut quod est inferius","is like what is below"],[41.61,"Māṇḍūkya Upaniṣad · Verse 1","oṃ","Om"],[43.25,"Māṇḍūkya Upaniṣad · Verse 1","bhūtaṃ bhavad bhaviṣyat","Past, present, future."],[45.53,"Māṇḍūkya Upaniṣad · Verses 8–12  ·  correspondences","A","Waking"],[47.85,"Māṇḍūkya Upaniṣad · Verses 8–12  ·  correspondences","U","Dreaming"],[50.06,"Māṇḍūkya Upaniṣad · Verses 8–12  ·  correspondences","M","Dreamless sleep"],[52.24,"Māṇḍūkya Upaniṣad · Verses 8–12  ·  correspondences","amātraś caturthaḥ","The fourth is without measure."],[54.5,"Gauḍapāda · Kārikā  I.27","ādir madhyam antas","Beginning, middle, end."],[56.72,"Gauḍapāda · Kārikā  I.29","amātraḥ","without measure"]],"passages":[[0,"Dao De Jing · 42","道","The Dao"],[11.62,"Dao De Jing · 42","三生萬物","Three gives rise to all things."],[14.37,"Dao De Jing · 42","萬物負陰而抱陽","All things bear yin and embrace yang."],[17.13,"Dao De Jing · 42","沖氣以為和","Their mingling breath makes harmony."],[19.7,"Zhuangzi · Discussion on Equalizing Things  ·  2","天地與我並生","Heaven, earth and I arise together."],[22.68,"Zhuangzi · Discussion on Equalizing Things  ·  2","萬物與我為一","All things and I are one."],[25.48,"Zhuangzi · Discussion on Equalizing Things  ·  2","旣已謂之一矣","Once I have called it one,"],[27.73,"Zhuangzi · Discussion on Equalizing Things  ·  2","且得無言乎","can there have been no saying?"],[30.51,"Zhuangzi · Discussion on Equalizing Things  ·  2","一與言為二","The one and the saying make two."],[33.28,"Zhuangzi · Discussion on Equalizing Things  ·  2","二與一為三","The two and the one make three."],[36.1,"Zhuangzi · Discussion on Equalizing Things  ·  2","自此以往，巧歷不能得","From here, even a master loses count."],[39.4,"The Hebrew prophetess · Christianos  ·  VI.v.6","Τὸ ἕν","The one"],[43.88,"The Hebrew prophetess · Christianos  ·  VI.v.6","γίνεται δύο","becomes two,"],[47.3,"The Hebrew prophetess · Christianos  ·  VI.v.6","καὶ τὰ δύο γʹ","and the two, three."],[50.26,"The Hebrew prophetess · Christianos  ·  VI.v.6","καὶ τοῦ τρίτου","And from the third,"],[52.73,"The Hebrew prophetess · Christianos  ·  VI.v.6","τὸ ἓν τέταρτον","the one is fourth."],[55.81,"The Hebrew prophetess · Christianos  ·  VI.v.6","ἓν δύο ἕν","One, two, one."],[59.1,"Sextus Empiricus · Against the Physicists  II.277–282","ἡ μονὰς ἀδιαίρετόν τι ἐστίν","The unit is indivisible."],[62.33,"Sextus Empiricus · Against the Physicists  II.277–282","οὕτω καὶ τὸ σημεῖον","So too is the point."],[64.34,"Sextus Empiricus · Against the Physicists  II.277–282","κατὰ τὴν δυάδα ἡ γραμμή","The line corresponds to two."],[67.38,"Sextus Empiricus · Against the Physicists  II.277–282","τὸ δὲ ἐπίπεδον κατὰ τὴν τριάδα","The plane figure to three."],[70.94,"Liu Hui · Nine Chapters  ·  The circular field","割之彌細","The finer the division,"],[73.12,"Liu Hui · Nine Chapters  ·  The circular field","所失彌少","the less is lost."],[74.96,"Liu Hui · Nine Chapters  ·  The circular field","割之又割","Cut and cut again."],[76.86,"Liu Hui · Nine Chapters  ·  The circular field","與圓周合體","It coincides with the circumference."],[78.8,"Nicholas of Cusa · De theologicis complementis  §5","omnis polygonia","Every polygon"],[81.24,"Nicholas of Cusa · De theologicis complementis  §5","certo numero angulorum","has a definite number of angles,"],[83.65,"Nicholas of Cusa · De theologicis complementis  §5","trigonum","The word “trigon”"],[86.37,"Nicholas of Cusa · De theologicis complementis  §5","trium angulorum","names a three-angled figure."],[89.27,"Nicholas of Cusa · De theologicis complementis  §5","tanto similior circulo","More angles bring it closer to a circle."],[91.78,"Nicholas of Cusa · De theologicis complementis  §5","si ad polygonias attendis","Look at the polygons."],[93.57,"Nicholas of Cusa · De theologicis complementis  §5","est infinitorum angulorum","The circle has infinitely many angles."],[95.45,"Nicholas of Cusa · De theologicis complementis  §5","ad ipsum circulum","Look at the circle itself."],[96.98,"Nicholas of Cusa · De theologicis complementis  §5","nullum angulum","You find no angle."],[98.5,"Emerald Tablet · Arundel MS 164  ·  fol. 155r","quod est superius","What is above"],[100.84,"Emerald Tablet · Arundel MS 164  ·  fol. 155r","sicut quod est inferius","is like what is below."],[103.55,"Emerald Tablet · Arundel MS 164  ·  fol. 155r","quod est inferius","What is below"],[105.85,"Emerald Tablet · Arundel MS 164  ·  fol. 155r","sicut quod est superius","is like what is above."],[108.79,"Emerald Tablet · Arundel MS 164  ·  fol. 155r","res omnes ab uno fuerunt","All things came from one."],[112.17,"Emerald Tablet · Arundel MS 164  ·  fol. 155r","ascendit a terra","It rises from the earth,"],[115.17,"Emerald Tablet · Arundel MS 164  ·  fol. 155r","descendit in terram","and descends to earth."],[118.2,"Māṇḍūkya Upaniṣad · Verse 1","oṃ","Om"],[120.09,"Māṇḍūkya Upaniṣad · Verse 1","bhūtaṃ bhavad bhaviṣyat","Past, present, future."],[122.22,"Māṇḍūkya Upaniṣad · Verse 1","trikālātītam","Beyond the three times."],[124.33,"Māṇḍūkya Upaniṣad · Verses 8–12  ·  correspondences","A","Waking"],[126.47,"Māṇḍūkya Upaniṣad · Verses 8–12  ·  correspondences","U","Dreaming"],[128.66,"Māṇḍūkya Upaniṣad · Verses 8–12  ·  correspondences","M","Dreamless sleep"],[130.92,"Māṇḍūkya Upaniṣad · Verses 8–12  ·  correspondences","amātraś caturthaḥ","The fourth is without measure."],[133.4,"Gauḍapāda · Kārikā  I.29","amātraḥ","Without measure"],[135.23,"Gauḍapāda · Kārikā  I.29","anantamātraś ca","and of infinite measure."],[137.31,"Dao De Jing · 42","道","The Dao"]],"chaptered":[[0,"Dao De Jing · 42","道","The Dao"],[11.62,"Dao De Jing · 42","三生萬物","Three gives rise to all things."],[14.37,"Dao De Jing · 42","萬物負陰而抱陽","All things bear yin and embrace yang."],[17.13,"Dao De Jing · 42","沖氣以為和","Their mingling breath makes harmony."],[19.7,"Zhuangzi · Discussion on Equalizing Things  ·  2","天地與我並生","Heaven, earth and I arise together."],[22.68,"Zhuangzi · Discussion on Equalizing Things  ·  2","萬物與我為一","All things and I are one."],[25.48,"Zhuangzi · Discussion on Equalizing Things  ·  2","旣已謂之一矣","Once I have called it one,"],[27.73,"Zhuangzi · Discussion on Equalizing Things  ·  2","且得無言乎","can there have been no saying?"],[30.51,"Zhuangzi · Discussion on Equalizing Things  ·  2","一與言為二","The one and the saying make two."],[33.28,"Zhuangzi · Discussion on Equalizing Things  ·  2","二與一為三","The two and the one make three."],[36.1,"Zhuangzi · Discussion on Equalizing Things  ·  2","自此以往，巧歷不能得","From here, even a master loses count."],[39.4,"The Hebrew prophetess · Christianos  ·  VI.v.6","Τὸ ἕν","The one"],[43.88,"The Hebrew prophetess · Christianos  ·  VI.v.6","γίνεται δύο","becomes two,"],[47.3,"The Hebrew prophetess · Christianos  ·  VI.v.6","καὶ τὰ δύο γʹ","and the two, three."],[50.26,"The Hebrew prophetess · Christianos  ·  VI.v.6","καὶ τοῦ τρίτου","And from the third,"],[52.73,"The Hebrew prophetess · Christianos  ·  VI.v.6","τὸ ἓν τέταρτον","the one is fourth."],[55.81,"The Hebrew prophetess · Christianos  ·  VI.v.6","ἓν δύο ἕν","One, two, one."],[59.1,"Sextus Empiricus · Against the Physicists  II.277–282","ἡ μονὰς ἀδιαίρετόν τι ἐστίν","The unit is indivisible."],[62.33,"Sextus Empiricus · Against the Physicists  II.277–282","οὕτω καὶ τὸ σημεῖον","So too is the point."],[64.34,"Sextus Empiricus · Against the Physicists  II.277–282","κατὰ τὴν δυάδα ἡ γραμμή","The line corresponds to two."],[67.38,"Sextus Empiricus · Against the Physicists  II.277–282","τὸ δὲ ἐπίπεδον κατὰ τὴν τριάδα","The plane figure to three."],[70.94,"Liu Hui · Nine Chapters  ·  The circular field","割之彌細","The finer the division,"],[73.12,"Liu Hui · Nine Chapters  ·  The circular field","所失彌少","the less is lost."],[74.96,"Liu Hui · Nine Chapters  ·  The circular field","割之又割","Cut and cut again."],[76.86,"Liu Hui · Nine Chapters  ·  The circular field","與圓周合體","It coincides with the circumference."],[78.8,"Nicholas of Cusa · De theologicis complementis  §5","omnis polygonia","Every polygon"],[81.24,"Nicholas of Cusa · De theologicis complementis  §5","certo numero angulorum","has a definite number of angles,"],[83.65,"Nicholas of Cusa · De theologicis complementis  §5","trigonum","The word “trigon”"],[86.37,"Nicholas of Cusa · De theologicis complementis  §5","trium angulorum","names a three-angled figure."],[89.27,"Nicholas of Cusa · De theologicis complementis  §5","tanto similior circulo","More angles bring it closer to a circle."],[91.78,"Nicholas of Cusa · De theologicis complementis  §5","si ad polygonias attendis","Look at the polygons."],[93.57,"Nicholas of Cusa · De theologicis complementis  §5","est infinitorum angulorum","The circle has infinitely many angles."],[95.45,"Nicholas of Cusa · De theologicis complementis  §5","ad ipsum circulum","Look at the circle itself."],[96.98,"Nicholas of Cusa · De theologicis complementis  §5","nullum angulum","You find no angle."],[98.5,"Emerald Tablet · Arundel MS 164  ·  fol. 155r","quod est superius","What is above"],[100.84,"Emerald Tablet · Arundel MS 164  ·  fol. 155r","sicut quod est inferius","is like what is below."],[103.55,"Emerald Tablet · Arundel MS 164  ·  fol. 155r","quod est inferius","What is below"],[105.85,"Emerald Tablet · Arundel MS 164  ·  fol. 155r","sicut quod est superius","is like what is above."],[108.79,"Emerald Tablet · Arundel MS 164  ·  fol. 155r","res omnes ab uno fuerunt","All things came from one."],[112.17,"Emerald Tablet · Arundel MS 164  ·  fol. 155r","ascendit a terra","It rises from the earth,"],[115.17,"Emerald Tablet · Arundel MS 164  ·  fol. 155r","descendit in terram","and descends to earth."],[118.2,"Māṇḍūkya Upaniṣad · Verse 1","oṃ","Om"],[120.09,"Māṇḍūkya Upaniṣad · Verse 1","bhūtaṃ bhavad bhaviṣyat","Past, present, future."],[122.22,"Māṇḍūkya Upaniṣad · Verse 1","trikālātītam","Beyond the three times."],[124.33,"Māṇḍūkya Upaniṣad · Verses 8–12  ·  correspondences","A","Waking"],[126.47,"Māṇḍūkya Upaniṣad · Verses 8–12  ·  correspondences","U","Dreaming"],[128.66,"Māṇḍūkya Upaniṣad · Verses 8–12  ·  correspondences","M","Dreamless sleep"],[130.92,"Māṇḍūkya Upaniṣad · Verses 8–12  ·  correspondences","amātraś caturthaḥ","The fourth is without measure."],[133.4,"Gauḍapāda · Kārikā  I.29","amātraḥ","Without measure"],[135.23,"Gauḍapāda · Kārikā  I.29","anantamātraś ca","and of infinite measure."],[137.9,"Von Neumann ordinals · Modern set notation","|∅| = 0","The empty set has no members."],[139.98,"Von Neumann ordinals · Modern set notation","|{∅}| = 1","The set containing it has one."],[142.93,"Theano · On Piety  ·  Stobaeus I.10.13","πρῶτόν τι καὶ δεύτερον","One thing first, another second."],[146.06,"G. W. F. Hegel · Philosophy of Nature  ·  §256","Die Linie geht daher in Fläche über.","The line thus passes into surface."],[149.55,"Fazang · Treatise on the Golden Lion  ·  §7","同時頓入一毛中","All the lions enter a single hair at once."],[153.52,"Heraclitus · Fragment B103  ·  in Porphyry","ξυνὸν γὰρ ἀρχὴ καὶ πέρας","Beginning and end are shared"],[155.32,"Heraclitus · Fragment B103  ·  in Porphyry","ἐπὶ κύκλου περιφερείας","on a circle’s circumference."],[157.21,"Dao De Jing · 42","道","The Dao"]],"coda":[[0,"Dao De Jing · 42","道","The Dao"],[11.62,"Dao De Jing · 42","三生萬物","Three gives rise to all things."],[14.37,"Dao De Jing · 42","萬物負陰而抱陽","All things bear yin and embrace yang."],[17.13,"Dao De Jing · 42","沖氣以為和","Their mingling breath makes harmony."],[19.7,"Zhuangzi · Discussion on Equalizing Things  ·  2","天地與我並生","Heaven, earth and I arise together."],[22.68,"Zhuangzi · Discussion on Equalizing Things  ·  2","萬物與我為一","All things and I are one."],[25.48,"Zhuangzi · Discussion on Equalizing Things  ·  2","旣已謂之一矣","Once I have called it one,"],[27.73,"Zhuangzi · Discussion on Equalizing Things  ·  2","且得無言乎","can there have been no saying?"],[30.51,"Zhuangzi · Discussion on Equalizing Things  ·  2","一與言為二","The one and the saying make two."],[33.28,"Zhuangzi · Discussion on Equalizing Things  ·  2","二與一為三","The two and the one make three."],[36.1,"Zhuangzi · Discussion on Equalizing Things  ·  2","自此以往，巧歷不能得","From here, even a master loses count."],[39.4,"The Hebrew prophetess · Christianos  ·  VI.v.6","Τὸ ἕν","The one"],[43.88,"The Hebrew prophetess · Christianos  ·  VI.v.6","γίνεται δύο","becomes two,"],[47.3,"The Hebrew prophetess · Christianos  ·  VI.v.6","καὶ τὰ δύο γʹ","and the two, three."],[50.26,"The Hebrew prophetess · Christianos  ·  VI.v.6","καὶ τοῦ τρίτου","And from the third,"],[52.73,"The Hebrew prophetess · Christianos  ·  VI.v.6","τὸ ἓν τέταρτον","the one is fourth."],[55.81,"The Hebrew prophetess · Christianos  ·  VI.v.6","ἓν δύο ἕν","One, two, one."],[59.1,"Sextus Empiricus · Against the Physicists  II.277–282","ἡ μονὰς ἀδιαίρετόν τι ἐστίν","The unit is indivisible."],[62.33,"Sextus Empiricus · Against the Physicists  II.277–282","οὕτω καὶ τὸ σημεῖον","So too is the point."],[64.34,"Sextus Empiricus · Against the Physicists  II.277–282","κατὰ τὴν δυάδα ἡ γραμμή","The line corresponds to two."],[67.38,"Sextus Empiricus · Against the Physicists  II.277–282","τὸ δὲ ἐπίπεδον κατὰ τὴν τριάδα","The plane figure to three."],[70.94,"Liu Hui · Nine Chapters  ·  The circular field","割之彌細","The finer the division,"],[73.12,"Liu Hui · Nine Chapters  ·  The circular field","所失彌少","the less is lost."],[74.96,"Liu Hui · Nine Chapters  ·  The circular field","割之又割","Cut and cut again."],[76.86,"Liu Hui · Nine Chapters  ·  The circular field","與圓周合體","It coincides with the circumference."],[78.8,"Nicholas of Cusa · De theologicis complementis  §5","omnis polygonia","Every polygon"],[81.24,"Nicholas of Cusa · De theologicis complementis  §5","certo numero angulorum","has a definite number of angles,"],[83.65,"Nicholas of Cusa · De theologicis complementis  §5","trigonum","The word “trigon”"],[86.37,"Nicholas of Cusa · De theologicis complementis  §5","trium angulorum","names a three-angled figure."],[89.27,"Nicholas of Cusa · De theologicis complementis  §5","tanto similior circulo","More angles bring it closer to a circle."],[91.78,"Nicholas of Cusa · De theologicis complementis  §5","si ad polygonias attendis","Look at the polygons."],[93.57,"Nicholas of Cusa · De theologicis complementis  §5","est infinitorum angulorum","The circle has infinitely many angles."],[95.45,"Nicholas of Cusa · De theologicis complementis  §5","ad ipsum circulum","Look at the circle itself."],[96.98,"Nicholas of Cusa · De theologicis complementis  §5","nullum angulum","You find no angle."],[98.5,"Emerald Tablet · Arundel MS 164  ·  fol. 155r","quod est superius","What is above"],[100.84,"Emerald Tablet · Arundel MS 164  ·  fol. 155r","sicut quod est inferius","is like what is below."],[103.55,"Emerald Tablet · Arundel MS 164  ·  fol. 155r","quod est inferius","What is below"],[105.85,"Emerald Tablet · Arundel MS 164  ·  fol. 155r","sicut quod est superius","is like what is above."],[108.79,"Emerald Tablet · Arundel MS 164  ·  fol. 155r","res omnes ab uno fuerunt","All things came from one."],[112.17,"Emerald Tablet · Arundel MS 164  ·  fol. 155r","ascendit a terra","It rises from the earth,"],[115.17,"Emerald Tablet · Arundel MS 164  ·  fol. 155r","descendit in terram","and descends to earth."],[118.2,"Māṇḍūkya Upaniṣad · Verse 1","oṃ","Om"],[120.09,"Māṇḍūkya Upaniṣad · Verse 1","bhūtaṃ bhavad bhaviṣyat","Past, present, future."],[122.22,"Māṇḍūkya Upaniṣad · Verse 1","trikālātītam","Beyond the three times."],[124.33,"Māṇḍūkya Upaniṣad · Verses 8–12  ·  correspondences","A","Waking"],[126.47,"Māṇḍūkya Upaniṣad · Verses 8–12  ·  correspondences","U","Dreaming"],[128.66,"Māṇḍūkya Upaniṣad · Verses 8–12  ·  correspondences","M","Dreamless sleep"],[130.92,"Māṇḍūkya Upaniṣad · Verses 8–12  ·  correspondences","amātraś caturthaḥ","The fourth is without measure."],[133.4,"Gauḍapāda · Kārikā  I.29","amātraḥ","Without measure"],[135.23,"Gauḍapāda · Kārikā  I.29","anantamātraś ca","and of infinite measure."],[137.9,"Von Neumann ordinals · Modern set notation","|∅| = 0","The empty set has no members."],[139.98,"Von Neumann ordinals · Modern set notation","|{∅}| = 1","The set containing it has one."],[142.93,"Theano · On Piety  ·  Stobaeus I.10.13","πρῶτόν τι καὶ δεύτερον","One thing first, another second."],[146.06,"G. W. F. Hegel · Philosophy of Nature  ·  §256","Die Linie geht daher in Fläche über.","The line thus passes into surface."],[149.55,"Fazang · Treatise on the Golden Lion  ·  §7","同時頓入一毛中","All the lions enter a single hair at once."],[153.52,"Heraclitus · Fragment B103  ·  in Porphyry","ξυνὸν γὰρ ἀρχὴ καὶ πέρας","Beginning and end are shared"],[155.32,"Heraclitus · Fragment B103  ·  in Porphyry","ἐπὶ κύκλου περιφερείας","on a circle’s circumference."],[157.21,"Dao De Jing · 42","道","The Dao"]],"mirror":[[0,"Dao De Jing · 42","道","The Dao"],[11.62,"Dao De Jing · 42","三生萬物","Three gives rise to all things."],[14.37,"Dao De Jing · 42","萬物負陰而抱陽","All things bear yin and embrace yang."],[17.13,"Dao De Jing · 42","沖氣以為和","Their mingling breath makes harmony."],[19.7,"Zhuangzi · Discussion on Equalizing Things  ·  2","天地與我並生","Heaven, earth and I arise together."],[22.68,"Zhuangzi · Discussion on Equalizing Things  ·  2","萬物與我為一","All things and I are one."],[25.48,"Zhuangzi · Discussion on Equalizing Things  ·  2","旣已謂之一矣","Once I have called it one,"],[27.73,"Zhuangzi · Discussion on Equalizing Things  ·  2","且得無言乎","can there have been no saying?"],[30.51,"Zhuangzi · Discussion on Equalizing Things  ·  2","一與言為二","The one and the saying make two."],[33.28,"Zhuangzi · Discussion on Equalizing Things  ·  2","二與一為三","The two and the one make three."],[36.1,"Zhuangzi · Discussion on Equalizing Things  ·  2","自此以往，巧歷不能得","From here, even a master loses count."],[39.4,"The Hebrew prophetess · Christianos  ·  VI.v.6","Τὸ ἕν","The one"],[43.88,"The Hebrew prophetess · Christianos  ·  VI.v.6","γίνεται δύο","becomes two,"],[47.3,"The Hebrew prophetess · Christianos  ·  VI.v.6","καὶ τὰ δύο γʹ","and the two, three."],[50.26,"The Hebrew prophetess · Christianos  ·  VI.v.6","καὶ τοῦ τρίτου","And from the third,"],[52.73,"The Hebrew prophetess · Christianos  ·  VI.v.6","τὸ ἓν τέταρτον","the one is fourth."],[55.81,"The Hebrew prophetess · Christianos  ·  VI.v.6","ἓν δύο ἕν","One, two, one."],[59.1,"Sextus Empiricus · Against the Physicists  II.277–282","ἡ μονὰς ἀδιαίρετόν τι ἐστίν","The unit is indivisible."],[62.33,"Sextus Empiricus · Against the Physicists  II.277–282","οὕτω καὶ τὸ σημεῖον","So too is the point."],[64.34,"Sextus Empiricus · Against the Physicists  II.277–282","κατὰ τὴν δυάδα ἡ γραμμή","The line corresponds to two."],[67.38,"Sextus Empiricus · Against the Physicists  II.277–282","τὸ δὲ ἐπίπεδον κατὰ τὴν τριάδα","The plane figure to three."],[70.94,"Liu Hui · Nine Chapters  ·  The circular field","割之彌細","The finer the division,"],[73.12,"Liu Hui · Nine Chapters  ·  The circular field","所失彌少","the less is lost."],[74.96,"Liu Hui · Nine Chapters  ·  The circular field","割之又割","Cut and cut again."],[76.86,"Liu Hui · Nine Chapters  ·  The circular field","與圓周合體","It coincides with the circumference."],[78.8,"Nicholas of Cusa · De theologicis complementis  §5","omnis polygonia","Every polygon"],[81.24,"Nicholas of Cusa · De theologicis complementis  §5","certo numero angulorum","has a definite number of angles,"],[83.65,"Nicholas of Cusa · De theologicis complementis  §5","trigonum","The word “trigon”"],[86.37,"Nicholas of Cusa · De theologicis complementis  §5","trium angulorum","names a three-angled figure."],[89.27,"Nicholas of Cusa · De theologicis complementis  §5","tanto similior circulo","More angles bring it closer to a circle."],[91.78,"Nicholas of Cusa · De theologicis complementis  §5","si ad polygonias attendis","Look at the polygons."],[93.57,"Nicholas of Cusa · De theologicis complementis  §5","est infinitorum angulorum","The circle has infinitely many angles."],[95.45,"Nicholas of Cusa · De theologicis complementis  §5","ad ipsum circulum","Look at the circle itself."],[96.98,"Nicholas of Cusa · De theologicis complementis  §5","nullum angulum","You find no angle."],[98.5,"Emerald Tablet · Arundel MS 164  ·  fol. 155r","quod est superius","What is above"],[100.84,"Emerald Tablet · Arundel MS 164  ·  fol. 155r","sicut quod est inferius","is like what is below."],[103.55,"Emerald Tablet · Arundel MS 164  ·  fol. 155r","quod est inferius","What is below"],[105.85,"Emerald Tablet · Arundel MS 164  ·  fol. 155r","sicut quod est superius","is like what is above."],[108.79,"Emerald Tablet · Arundel MS 164  ·  fol. 155r","res omnes ab uno fuerunt","All things came from one."],[112.17,"Emerald Tablet · Arundel MS 164  ·  fol. 155r","ascendit a terra","It rises from the earth,"],[115.17,"Emerald Tablet · Arundel MS 164  ·  fol. 155r","descendit in terram","and descends to earth."],[118.2,"Māṇḍūkya Upaniṣad · Verse 1","oṃ","Om"],[120.09,"Māṇḍūkya Upaniṣad · Verse 1","bhūtaṃ bhavad bhaviṣyat","Past, present, future."],[122.22,"Māṇḍūkya Upaniṣad · Verse 1","trikālātītam","Beyond the three times."],[124.33,"Māṇḍūkya Upaniṣad · Verses 8–12  ·  correspondences","A","Waking"],[126.47,"Māṇḍūkya Upaniṣad · Verses 8–12  ·  correspondences","U","Dreaming"],[128.66,"Māṇḍūkya Upaniṣad · Verses 8–12  ·  correspondences","M","Dreamless sleep"],[130.92,"Māṇḍūkya Upaniṣad · Verses 8–12  ·  correspondences","amātraś caturthaḥ","The fourth is without measure."],[133.4,"Gauḍapāda · Kārikā  I.29","amātraḥ","Without measure"],[135.23,"Gauḍapāda · Kārikā  I.29","anantamātraś ca","and of infinite measure."],[137.9,"Fazang · Golden Lion §7","一一毛處，各有金師子","In every hair, a golden lion."],[141,"Fazang · Golden Lion §7","同時頓入一毛中","All enter a single hair at once."],[143.92000000000002,"Leibniz · Monadology §56","chaque substance simple","Each simple substance"],[145.86,"Leibniz · Monadology §56","a des rapports","has relations"],[147.34,"Leibniz · Monadology §56","qui expriment toutes les autres","that express all the others."],[149.64000000000001,"Leibniz · Monadology §56","un miroir vivant perpétuel de l’univers","a perpetual living mirror of the universe."],[152.82,"Fazang · Golden Lion §7","如是重重無盡","Layer upon layer, without end,"],[155.27,"Fazang · Golden Lion §7","猶天帝網珠","like the jewels of Indra’s net."],[157.6,"Von Neumann ordinals · Modern set notation","|∅| = 0","The empty set has no members."],[159.67999999999998,"Von Neumann ordinals · Modern set notation","|{∅}| = 1","The set containing it has one."],[162.63,"Theano · On Piety  ·  Stobaeus I.10.13","πρῶτόν τι καὶ δεύτερον","One thing first, another second."],[165.76,"G. W. F. Hegel · Philosophy of Nature  ·  §256","Die Linie geht daher in Fläche über.","The line thus passes into surface."],[169.25,"Fazang · Treatise on the Golden Lion  ·  §7","同時頓入一毛中","All the lions enter a single hair at once."],[173.22,"Heraclitus · Fragment B103  ·  in Porphyry","ξυνὸν γὰρ ἀρχὴ καὶ πέρας","Beginning and end are shared"],[175.01999999999998,"Heraclitus · Fragment B103  ·  in Porphyry","ἐπὶ κύκλου περιφερείας","on a circle’s circumference."],[176.91,"Dao De Jing · 42","道","The Dao"]]};
const films=[
 {
  "id": "film-polygons-to-all-things",
  "title": "To All Things",
  "group": "Polygon films",
  "source": "archive/dao-polygons/Geometry of Nothing - Dao 42 - To All Things.mp4",
  "profile": "polar",
  "details": "Split the upper apex, then release an edge midpoint in turn: triangle opens through every integer polygon to the circle.",
  "style": "handoff",
  "grain": true,
  "sourceAssets": [
   "archive/dao-polygons/Geometry of Nothing - Dao 42 - To All Things.mp4",
   "archive/dao-polygons/Dao 42 - To All Things - Continuous Loop.gif"
  ]
 },
 {
  "id": "film-polygons-radial-polygons",
  "title": "Radial Polygons",
  "group": "Polygon films",
  "source": "archive/dao-polygons/radial/Dao 42 - Radial Polygons.mp4",
  "profile": "minkowski",
  "details": "Successive edge families swell together from triangle to circle under Minkowski addition.",
  "style": "handoff",
  "grain": true,
  "sourceAssets": [
   "archive/dao-polygons/radial/Dao 42 - Radial Polygons.mp4",
   "archive/dao-polygons/radial/Dao 42 - Radial Polygons - Continuous Loop.gif"
  ]
 },
 {
  "id": "film-polygons-one-edge-at-a-time",
  "title": "One Edge at a Time",
  "group": "Polygon films",
  "source": "archive/dao-polygons/radial/fifth-corner/Dao 42 - One Edge at a Time.mp4",
  "profile": "edge",
  "details": "Enter one new corner from an edge midpoint while moving the others as little as possible, one side added per step.",
  "style": "handoff",
  "grain": true,
  "sourceAssets": [
   "archive/dao-polygons/radial/fifth-corner/Dao 42 - One Edge at a Time.mp4",
   "archive/dao-polygons/radial/fifth-corner/Dao 42 - One Edge at a Time - Continuous Loop.gif"
  ]
 },
 {
  "id": "film-polygons-the-fourth-corner",
  "title": "The Fourth Corner",
  "group": "Polygon films",
  "source": "archive/dao-polygons/radial/fourth-corner/Dao 42 - The Fourth Corner.mp4",
  "profile": "fourth",
  "details": "Pull a fourth corner from one side of the triangle while keeping the old edge inside as a quiet diagonal.",
  "style": "handoff",
  "grain": true,
  "sourceAssets": [
   "archive/dao-polygons/radial/fourth-corner/Dao 42 - The Fourth Corner.mp4",
   "archive/dao-polygons/radial/fourth-corner/Dao 42 - The Fourth Corner - Continuous Loop.gif"
  ]
 },
 {
  "id": "film-polygons-open-circle",
  "title": "Open Circle",
  "group": "Polygon films",
  "source": "archive/dao-polygons/radial/open-circle/Dao 42 - Open Circle.mp4",
  "profile": "edge",
  "details": "An open annulus closes inward to fill the first disc, then retracts to a point and adds one edge at a time.",
  "style": "iris",
  "grain": false,
  "sourceAssets": [
   "archive/dao-polygons/radial/open-circle/Dao 42 - Open Circle.mp4",
   "archive/dao-polygons/radial/open-circle/Dao 42 - Open Circle.gif"
  ]
 },
 {
  "id": "film-polygons-original-fill",
  "title": "Original Fill",
  "group": "Polygon films",
  "source": "archive/dao-polygons/radial/original-fill/Dao 42 - Original Fill.mp4",
  "profile": "edge",
  "details": "The full circle brightens in place, retracts to one point, draws a line and a triangle, and reaches the circle again one side at a time.",
  "style": "handoff",
  "grain": false,
  "sourceAssets": [
   "archive/dao-polygons/radial/original-fill/Dao 42 - Original Fill.mp4",
   "archive/dao-polygons/radial/original-fill/Dao 42 - Original Fill.gif"
  ]
 },
 {
  "id": "film-root-2d-fluid-inversion",
  "title": "Planar Fluid Inversion",
  "group": "Dao loop films",
  "source": "archive/dao-root/Geometry of Nothing - 2D Fluid Inversion.mp4",
  "profile": "local",
  "details": "A swift fluid pullback to the origin gives way to local triangular cells waking their neighbors toward the circle.",
  "style": "fluid",
  "sourceAssets": [
   "archive/dao-root/Geometry of Nothing - 2D Fluid Inversion.mp4"
  ]
 },
 {
  "id": "film-root-2d-local-rules",
  "title": "Planar Local Rules",
  "group": "Dao loop films",
  "source": "archive/dao-root/Geometry of Nothing - 2D Local Rules.mp4",
  "profile": "local",
  "details": "Between triangle and circle, an excitable triangular lattice spreads by neighbor rule alone.",
  "style": "composite",
  "sourceAssets": [
   "archive/dao-root/Geometry of Nothing - 2D Local Rules.mp4"
  ]
 },
 {
  "id": "film-root-2d-slower-fill",
  "title": "Planar Slower Fill",
  "group": "Dao loop films",
  "source": "archive/dao-root/Geometry of Nothing - 2D Slower Fill.mp4",
  "profile": "local",
  "details": "A held opening fill and handoff carry into the excitable planar cell lattice.",
  "style": "slow",
  "sourceAssets": [
   "archive/dao-root/Geometry of Nothing - 2D Slower Fill.mp4"
  ]
 },
 {
  "id": "film-root-2d",
  "title": "Assembled Loop · Planar",
  "group": "Dao loop films",
  "source": "archive/dao-root/Geometry of Nothing - 2D.mp4",
  "profile": "local",
  "details": "Point, line, and triangle carry through the excitable planar cell field into the returning circle.",
  "style": "assembled",
  "sourceAssets": [
   "archive/dao-root/Geometry of Nothing - 2D.mp4"
  ]
 },
 {
  "id": "film-root-3d-faceted-study",
  "title": "Faceted Loop · Solid",
  "group": "Dao loop films",
  "source": "archive/dao-root/Geometry of Nothing - 3D Faceted Study.mp4",
  "profile": "solid",
  "details": "A fourth corner lifts behind the triangle to close a tetrahedron whose faces subdivide onto the sphere.",
  "style": "composite",
  "sourceAssets": [
   "archive/dao-root/Geometry of Nothing - 3D Faceted Study.mp4"
  ]
 },
 {
  "id": "film-root-3d-fluid-inversion",
  "title": "3D Fluid Inversion",
  "group": "Dao loop films",
  "source": "archive/dao-root/Geometry of Nothing - 3D Fluid Inversion.mp4",
  "profile": "solid",
  "details": "A swift fluid pullback to the origin unfolds through line and triangle into a subdividing tetrahedral sphere.",
  "style": "fluid",
  "sourceAssets": [
   "archive/dao-root/Geometry of Nothing - 3D Fluid Inversion.mp4"
  ]
 },
 {
  "id": "film-root-3d-slower-fill",
  "title": "3D Slower Fill",
  "group": "Dao loop films",
  "source": "archive/dao-root/Geometry of Nothing - 3D Slower Fill.mp4",
  "profile": "solid",
  "details": "A slow opening fill and retreat feed a tetrahedron subdividing into a curved shell.",
  "style": "slow",
  "sourceAssets": [
   "archive/dao-root/Geometry of Nothing - 3D Slower Fill.mp4"
  ]
 },
 {
  "id": "film-root-3d",
  "title": "Assembled Loop · Solid",
  "group": "Dao loop films",
  "source": "archive/dao-root/Geometry of Nothing - 3D.mp4",
  "profile": "solid",
  "details": "The full verse loop turns into depth as a tetrahedron subdivides onto the sphere.",
  "style": "assembled",
  "sourceAssets": [
   "archive/dao-root/Geometry of Nothing - 3D.mp4"
  ]
 },
 {
  "id": "film-root-cellular-grain",
  "title": "Cellular Grain",
  "group": "Dao loop films",
  "source": "archive/dao-root/Geometry of Nothing - Cellular Grain.mp4",
  "profile": "grain",
  "details": "The disc holds its rim through inversion while a pinned grain and neighbor-cell lattice carry the triangle to its circular limit.",
  "style": "handoff",
  "sourceAssets": [
   "archive/dao-root/Geometry of Nothing - Cellular Grain.mp4"
  ]
 },
 {
  "id": "film-root-final-2d",
  "title": "The Whole Turn · Planar",
  "group": "Dao loop films",
  "source": "archive/dao-root/Geometry of Nothing - Final 2D.mp4",
  "profile": "dyadic",
  "details": "Dim circle brightens as its radius retreats to a single point, then unfolds line, triangle, and doubling polygons beneath paired Chinese and English lines.",
  "style": "retreat",
  "sourceAssets": [
   "archive/dao-root/Geometry of Nothing - Final 2D.mp4"
  ]
 },
 {
  "id": "film-root-final-sliding-verse",
  "title": "The Whole Turn · Sliding Verse",
  "group": "Dao loop films",
  "source": "archive/dao-root/Geometry of Nothing - Final Sliding Verse.mp4",
  "profile": "dyadic",
  "details": "Power-law pullback from circle to point, timed to the sliding-verse handoff across the dyadic polygons.",
  "style": "sliding",
  "sourceAssets": [
   "archive/dao-root/Geometry of Nothing - Final Sliding Verse.mp4"
  ]
 },
 {
  "id": "film-root-final",
  "title": "The Whole Turn",
  "group": "Dao loop films",
  "source": "archive/dao-root/Geometry of Nothing - Final.mp4",
  "profile": "dyadic",
  "details": "From the single character 道, a full disc retreats by power law to one point, draws a line and a triangle, and doubles its sides back to the circle.",
  "style": "reveal",
  "sourceAssets": [
   "archive/dao-root/Geometry of Nothing - Final.mp4"
  ]
 },
 {
  "id": "film-root-short-cut",
  "title": "Short Cut",
  "group": "Dao loop films",
  "source": "archive/dao-root/Geometry of Nothing - Short Cut.mp4",
  "profile": "dyadic",
  "details": "The thirty-two-second loop condensed to nineteen point seven seconds, beginning its inward retreat while the disc still fills.",
  "style": "short",
  "sourceAssets": [
   "archive/dao-root/Geometry of Nothing - Short Cut.mp4"
  ]
 },
 {
  "id": "film-root-verse-handoff",
  "title": "Verse Handoff",
  "group": "Dao loop films",
  "source": "archive/dao-root/Geometry of Nothing - Verse Handoff.mp4",
  "profile": "dyadic",
  "details": "Inversion at fixed rim before the circle pulls back to one point on the verse handoff.",
  "style": "handoff",
  "sourceAssets": [
   "archive/dao-root/Geometry of Nothing - Verse Handoff.mp4"
  ]
 },
 {
  "id": "film-root-zero-to-one",
  "title": "Zero to One",
  "group": "Dao loop films",
  "source": "archive/dao-root/Geometry of Nothing - Zero to One.mp4",
  "profile": "dyadic",
  "details": "The rim creeps inward from zero before gathering speed into the single point of one.",
  "style": "creep",
  "sourceAssets": [
   "archive/dao-root/Geometry of Nothing - Zero to One.mp4"
  ]
 },
 {
  "id": "film-root-test-composite",
  "title": "Loop with Cellular Insert",
  "group": "Dao loop films",
  "source": "archive/dao-root/test-composite.mp4",
  "profile": "local",
  "details": "Early plate joining the retreating circle loop to the excitable triangular cell passage.",
  "style": "composite",
  "sourceAssets": [
   "archive/dao-root/test-composite.mp4"
  ]
 },
 {
  "id": "film-root-test-insert",
  "title": "Triangular Cell Insert",
  "group": "Dao loop films",
  "source": "archive/dao-root/test-insert.mp4",
  "profile": "local",
  "details": "The excitable triangular cell passage isolated on its own ten-second clock.",
  "style": "insert",
  "sourceAssets": [
   "archive/dao-root/test-insert.mp4"
  ]
 },
 {
  "id": "film-sol-2d-dao-2d-local-rules",
  "title": "Local Rules in the Plane",
  "group": "Cell studies",
  "source": "archive/dao-sol-2d/DAO 2D - Local Rules.mp4",
  "profile": "local",
  "details": "Three seed cells wake their neighbors across a triangular lattice until the front meets the bounding circle.",
  "style": "insert",
  "cuts": false,
  "sourceAssets": [
   "archive/dao-sol-2d/DAO 2D - Local Rules.mp4"
  ]
 },
 {
  "id": "film-sol-3d-dao-3d-faceted-study-v2",
  "title": "Faceted Solid with Sections",
  "group": "Cell studies",
  "source": "archive/dao-sol-3d/Dao - 3D Faceted Study v2.mp4",
  "profile": "solid",
  "details": "A tetrahedron subdivides dyadically onto the sphere while three oblique planes cut circular sections across it.",
  "style": "insert",
  "cuts": true,
  "sourceAssets": [
   "archive/dao-sol-3d/Dao - 3D Faceted Study v2.mp4"
  ]
 },
 {
  "id": "film-sol-3d-dao-3d-faceted-study",
  "title": "Faceted Solid",
  "group": "Cell studies",
  "source": "archive/dao-sol-3d/Dao - 3D Faceted Study.mp4",
  "profile": "solid",
  "details": "A tetrahedron unfolds from the plane and subdivides dyadically onto the sphere.",
  "style": "insert",
  "cuts": false,
  "sourceAssets": [
   "archive/dao-sol-3d/Dao - 3D Faceted Study.mp4"
  ]
 },
 {
  "id": "film-text-studies-liu-hui-across-the-seam",
  "title": "Liu Hui · Across the Seam",
  "group": "Text films",
  "source": "archive/dao-text-studies/Liu Hui - Across the seam.mp4",
  "profile": "grain",
  "details": "Liu Hui’s circular-field gloss paced to the cellular polygon limit: cut and cut again until nothing is lost and the polygon coincides with the circle.",
  "style": "handoff",
  "cue": "Liu Hui",
  "laps": 1,
  "sourceAssets": [
   "archive/dao-text-studies/Liu Hui - Across the seam.mp4"
  ]
 },
 {
  "id": "film-text-studies-wang-bi-cellular-grain-comparison",
  "title": "Wang Bi · Speech and One",
  "group": "Text films",
  "source": "archive/dao-text-studies/Wang Bi - Cellular Grain comparison.mp4",
  "profile": "grain",
  "details": "Wang Bi’s gloss on Chapter 42 over cellular grain: from nonbeing comes one; speech and one make two; from one and two, three arises.",
  "style": "handoff",
  "cue": "Wang Bi",
  "laps": 1,
  "sourceAssets": [
   "archive/dao-text-studies/Wang Bi - Cellular Grain comparison.mp4"
  ]
 },
 {
  "id": "film-text-studies-zhuangzi-cellular-grain-comparison",
  "title": "Zhuangzi · One and the Saying",
  "group": "Text films",
  "source": "archive/dao-text-studies/Zhuangzi - Cellular Grain comparison.mp4",
  "profile": "grain",
  "details": "Zhuangzi’s second chapter over cellular grain: once called one, the one and its saying make two, and two with one make three.",
  "style": "handoff",
  "cue": "Zhuangzi",
  "laps": 1,
  "sourceAssets": [
   "archive/dao-text-studies/Zhuangzi - Cellular Grain comparison.mp4"
  ]
 },
 {
  "id": "film-text-studies-the-returning-line",
  "title": "The Returning Line",
  "group": "Text films",
  "source": "archive/dao-text-studies/returning-line/Geometry of Nothing - The Returning Line.mp4",
  "profile": "grain",
  "details": "Three laps of the cellular loop read through Pythagorean points and lines, Cusa’s polygon limit, Euclid’s definitions, Liu Hui’s cuts, and circle inversion exchanging zero with infinity.",
  "cue": "returning",
  "laps": 3,
  "style": "handoff",
  "sourceAssets": [
   "archive/dao-text-studies/returning-line/Geometry of Nothing - The Returning Line.mp4"
  ]
 },
 {
  "id": "film-early-chapter-42",
  "title": "Chapter 42",
  "group": "First films",
  "source": "archive/early/Geometry of Nothing - Chapter 42.mp4",
  "profile": "early",
  "details": "A single bright point swells to a circular rim, then diminishes into an almost empty field.",
  "style": "chapter",
  "sourceAssets": [
   "archive/early/Geometry of Nothing - Chapter 42.mp4"
  ]
 },
 {
  "id": "film-early-continuous-verse",
  "title": "Continuous Verse",
  "group": "First films",
  "source": "archive/early/Geometry of Nothing - Continuous Verse.mp4",
  "profile": "early",
  "details": "Filled disc, two-point line, dyadic polygons, and ring beneath continuous bilingual lines.",
  "style": "cont",
  "sourceAssets": [
   "archive/early/Geometry of Nothing - Continuous Verse.mp4"
  ]
 },
 {
  "id": "film-early-flat-opening",
  "title": "Flat Opening",
  "group": "First films",
  "source": "archive/early/Geometry of Nothing - Flat Opening.mp4",
  "profile": "early",
  "details": "An unshaded white disc pulls into a two-point segment and opens back into a clean ring.",
  "style": "flat",
  "sourceAssets": [
   "archive/early/Geometry of Nothing - Flat Opening.mp4"
  ]
 },
 {
  "id": "film-early-futuro-3d",
  "title": "Futuro 3D",
  "group": "First films",
  "source": "archive/early/Geometry of Nothing - Futuro 3D.mp4",
  "profile": "early",
  "details": "Point and ring gather depth as a grain-lit sphere.",
  "style": "3d",
  "sourceAssets": [
   "archive/early/Geometry of Nothing - Futuro 3D.mp4"
  ]
 },
 {
  "id": "film-early-futuro",
  "title": "Futuro",
  "group": "First films",
  "source": "archive/early/Geometry of Nothing - Futuro.mp4",
  "profile": "early",
  "details": "Point and ring resolve into a bright disc over a crosshatched field.",
  "style": "tile",
  "sourceAssets": [
   "archive/early/Geometry of Nothing - Futuro.mp4"
  ]
 },
 {
  "id": "film-early-inversion",
  "title": "Inversion",
  "group": "First films",
  "source": "archive/early/Geometry of Nothing - Inversion.mp4",
  "profile": "early",
  "details": "Point and outer ring invert into a compact filled disc.",
  "style": "inverse",
  "sourceAssets": [
   "archive/early/Geometry of Nothing - Inversion.mp4"
  ]
 },
 {
  "id": "film-early-slow-cut",
  "title": "Slow Cut",
  "group": "First films",
  "source": "archive/early/Geometry of Nothing - Slow Cut.mp4",
  "profile": "early",
  "details": "Held point and ring beats settling into a half-radius disc.",
  "style": "slow",
  "sourceAssets": [
   "archive/early/Geometry of Nothing - Slow Cut.mp4"
  ]
 },
 {
  "id": "film-early-ten-thousand-things",
  "title": "Ten Thousand Things",
  "group": "First films",
  "source": "archive/early/Geometry of Nothing - Ten Thousand Things.mp4",
  "profile": "early",
  "details": "Full disc, parted pair, dyadic polygons, and closing ring.",
  "style": "myriad",
  "sourceAssets": [
   "archive/early/Geometry of Nothing - Ten Thousand Things.mp4",
   "archive/dao-root/base.mp4"
  ]
 },
 {
  "id": "film-early-the-dao-first",
  "title": "The Dao First",
  "group": "First films",
  "source": "archive/early/Geometry of Nothing - The Dao First.mp4",
  "profile": "early",
  "details": "Grain-lit sphere retracting to two points, dyadic polygons, and a ring.",
  "style": "first",
  "sourceAssets": [
   "archive/early/Geometry of Nothing - The Dao First.mp4"
  ]
 },
 {
  "id": "film-early-the-dao",
  "title": "The Dao",
  "group": "First films",
  "source": "archive/early/Geometry of Nothing - The Dao.mp4",
  "profile": "early",
  "details": "Point and ring over a crosshatched field, closing on a warm disc.",
  "style": "dao",
  "sourceAssets": [
   "archive/early/Geometry of Nothing - The Dao.mp4"
  ]
 },
 {
  "id": "film-early-geometry-of-nothing",
  "title": "Geometry of Nothing",
  "group": "First films",
  "source": "archive/early/Geometry of Nothing.mp4",
  "profile": "early",
  "details": "Point and rim diminish into an almost empty field, leaving zero.",
  "style": "zero",
  "sourceAssets": [
   "archive/early/Geometry of Nothing.mp4"
  ]
 },
 {
  "id": "film-geometry-of-nothing-sourcebook-infinite-angles-and-no-angle",
  "title": "Infinite Angles and No Angle",
  "group": "Text films",
  "source": "archive/geometry-of-nothing-sourcebook/Geometry of Nothing - Infinite Angles and No Angle.mp4",
  "profile": "grain",
  "details": "Three laps of the cellular loop read through Sextus Empiricus, Cusa’s circle of infinite angles and no angle, Maria’s axiom in Greek, the Emerald Tablet, and Gauḍapāda’s measureless fourth.",
  "cue": "anglefinal",
  "laps": 3,
  "style": "handoff",
  "sourceAssets": [
   "archive/geometry-of-nothing-sourcebook/Geometry of Nothing - Infinite Angles and No Angle.mp4"
  ]
 },
 {
  "id": "film-geometry-of-nothing-sourcebook-infinite-angles",
  "title": "Infinite Angles",
  "group": "Text films",
  "source": "archive/geometry-of-nothing-sourcebook/Geometry of Nothing - Infinite Angles.mp4",
  "profile": "grain",
  "details": "Early three-lap cut pairing Sextus Empiricus, Cusa’s circle without angle, Maria’s axiom in Patai’s rendering, and the Māṇḍūkya fourth.",
  "cue": "angles",
  "laps": 3,
  "style": "handoff",
  "sourceAssets": [
   "archive/geometry-of-nothing-sourcebook/Geometry of Nothing - Infinite Angles.mp4"
  ]
 },
 {
  "id": "film-geometry-of-nothing-sourcebook-indras-net-and-the-living-mirror",
  "title": "Indra’s Net and the Living Mirror",
  "group": "Text films",
  "source": "archive/geometry-of-nothing-sourcebook/living-mirror/Geometry of Nothing - Indras Net and the Living Mirror.mp4",
  "profile": "grain",
  "details": "Nine laps of the cellular loop gather witnesses from Chapter 42 to Heraclitus; on the eighth lap, the grain opens into Fazang’s jewels of Indra’s net and Leibniz’s living mirror, each node holding a nested copy of the whole.",
  "cue": "mirror",
  "laps": 9,
  "style": "handoff",
  "sourceAssets": [
   "archive/geometry-of-nothing-sourcebook/living-mirror/Geometry of Nothing - Indras Net and the Living Mirror.mp4"
  ]
 },
 {
  "id": "film-geometry-of-nothing-sourcebook-dao-42-and-the-returning-passages",
  "title": "Dao 42 and the Returning Passages",
  "group": "Text films",
  "source": "archive/geometry-of-nothing-sourcebook/passage-cycle/Geometry of Nothing - Dao 42 and the Returning Passages.mp4",
  "profile": "grain",
  "details": "Seven laps of the cellular loop set Chapter 42 alongside Zhuangzi, Maria’s one-two-one, Sextus Empiricus, Liu Hui, Cusa, the Emerald Tablet, and the Māṇḍūkya Upaniṣad.",
  "cue": "passages",
  "laps": 7,
  "style": "handoff",
  "sourceAssets": [
   "archive/geometry-of-nothing-sourcebook/passage-cycle/Geometry of Nothing - Dao 42 and the Returning Passages.mp4"
  ]
 },
 {
  "id": "film-geometry-of-nothing-sourcebook-passages-in-turn-chaptered",
  "title": "Passages in Turn · Nine Witnesses",
  "group": "Text films",
  "source": "archive/geometry-of-nothing-sourcebook/passage-cycle/Geometry of Nothing - Passages in Turn (chaptered).mp4",
  "profile": "grain",
  "details": "Eight laps add von Neumann’s empty set, Theano, Hegel, Fazang, and Heraclitus’s shared beginning and end on the circle’s rim.",
  "cue": "chaptered",
  "laps": 8,
  "style": "handoff",
  "sourceAssets": [
   "archive/geometry-of-nothing-sourcebook/passage-cycle/Geometry of Nothing - Passages in Turn (chaptered).mp4"
  ]
 },
 {
  "id": "film-geometry-of-nothing-sourcebook-passages-in-turn",
  "title": "Passages in Turn",
  "group": "Text films",
  "source": "archive/geometry-of-nothing-sourcebook/passage-cycle/Geometry of Nothing - Passages in Turn.mp4",
  "profile": "grain",
  "details": "Eight continuous laps from Chapter 42 through von Neumann’s empty set and Heraclitus’s circle where beginning and end coincide.",
  "cue": "coda",
  "laps": 8,
  "style": "handoff",
  "sourceAssets": [
   "archive/geometry-of-nothing-sourcebook/passage-cycle/Geometry of Nothing - Passages in Turn.mp4"
  ]
 }
];
function earlyStudy(api,u,style){
 const tiled=style==='tile'||style==='dao';
 if(tiled&&api.flag('grain')){
   const field=.95,s=.16;
   for(let j=-5;j<=5;j++)for(let i=-5;i<=5;i++){
     const x=i*s,y=j*s;if(Math.hypot(x,y)>field)continue;
     if(api.flag('edges')){api.line([x-.055,y-.055,-.05],[x+.055,y+.055,-.05],material(.42),.7);
        api.line([x+.055,y-.055,-.05],[x-.055,y+.055,-.05],material(.28),.7)}
     else api.dot([x,y,-.05],.8,material(.43));
   }
 }
 if(['myriad','first','flat','cont'].includes(style)){
   const f=smooth(.12,.44,u),r=.037+(1-f)*(style==='myriad'||style==='first'?1:.43);
   if(u<.43)disc(api,r,1,false,style==='first');
   else if(u<.66){let x=((style==='flat'||style==='cont') ? .45 : .15)*smooth(.43,.6,u);
      softDot(api,[-x,0,0]);softDot(api,[x,0,0]);if(x>.16&&api.flag('edges'))api.line([-x,0,0],[x,0,0]);}
   else if(u<.78)dyadic(api,smooth(.66,.78,u));
   else stroke(api,regular(80,0,1-.5*smooth(.92,1,u)));
 }else if(u<.30){softDot(api,origin,2+1.5*Math.sin(Math.PI*u/.30));
 }else if(u<.65){const r=.04+.94*smooth(.30,.45,u);stroke(api,regular(80,0,r));}
 else if(style==='chapter'||style==='zero'){const r=1-smooth(.58,.80,u);if(r>.018)stroke(api,regular(64,0,r));}
 else {let size=style==='inverse'?.19:style==='slow'?.47:.8;
    if(style==='3d'&&api.flag('shading')){
       disc(api,size,1,false,true);
       for(let j=0;j<80;j++){const z=(j+.5)/80,q=Math.sqrt(1-z*z),a=j*2.399963;
         const p=[size*q*Math.cos(a),size*q*Math.sin(a),size*z];
         api.dot(p,1.5,material(.35+.55*z));}
    }else disc(api,size,smooth(.62,.78,u),false,tiled);
 }
}
// ── The first films, redrawn from their own frames ───────────────────────────
// Each of these was measured from its archived film at ten frames a second: where the figure is, how wide and how
// high, how bright at the centre, when the lettering changes. All of them are made of the same few beats in different
// orders and at different speeds: a point; a line drawn out; a third point lifted to a triangle; the sides dividing,
// six, twelve, twenty-four, up to the circle; the circle going out; a disc or a glow coming up; the disc shrinking back
// to the point. A beat's times are in the film's own seconds. The earlier redrawings, which left the line, the
// triangle and the dividing sides out, are kept as drafts (`…-first-redrawing`).
const SHRINK={t:[0,.2,.4,.6,.8,1,1.2,1.4,1.6,1.8,2,2.2,2.5,2.8,3.1,3.4,3.7,4,4.4,4.7,5.2],
  r:[1,.95,.9,.84,.767,.694,.621,.548,.475,.415,.355,.302,.243,.19,.15,.116,.095,.076,.06,.05,.043]};
const SHRINK_FAST={t:[0,.2,.4,.6,.8,1,1.2,1.4,1.6,1.8,2,2.2,2.4,2.6,2.8,3,3.2],
  r:[1,.93,.837,.725,.607,.495,.393,.309,.24,.185,.143,.117,.09,.073,.063,.05,.043]};
const GLOW={t:[12.6,13.3,13.4,13.5,13.6,13.7,13.8,13.9,14,14.1,14.2],s:[1,.95,.84,.66,.5,.35,.233,.143,.077,.04,.02],
  p:[.01,.23,.29,.37,.43,.5,.55,.58,.62,.73,.83]};
const V='Dao De Jing · 42',myriadThings='Three gives rise to the myriad things.';
const verse=(a,b,c,d,e,last=myriadThings)=>[[a,V,'道生一','The Dao gives rise to one.'],[b,V,'一生二','One gives rise to two.'],[c,V,'二生三','Two gives rise to three.'],[d,V,'三生萬物',last]].concat(e===undefined?[]:[[e,V,'道','The Dao']]);
const YAW=[[3.4,6,7.8,9,10.4,12.9,14.7],[32.6,32.6,20,3,13,30,0]],PITCH=[[9,10.4,11.5,12.9,13.6],[0,20,20,9,0]];
const figure={line:[1.9,2.7],tri:[3.4,4.5],divide:5.3,levels:8,dim:[10.2,11]};
const EARLY={
 zero:{len:15,...figure,glow:true,preview:13,
   track:[[0,'','1','POINT'],[1.9,'','2','LINE'],[3.5,'','3','POLYGON'],[7.3,'','∞','CIRCLE'],[11.1,'','0','EMPTINESS'],[13.2,'','1','EMPTINESS COUNTS AS ONE']],
   details:'A point, counted 1. A line is drawn out of it, 2. A third point lifts and the line is a triangle, 3; its sides divide and divide up to the circle, ∞. The circle goes out: 0, emptiness. A glow gathers out of the empty field into the point again: emptiness counts as one.'},
 chapter:{len:15,...figure,glow:true,preview:13,track:[[0,V,'',''],...verse(.35,2,3.5,5.4),[11,V,'','']],
   details:'The first film under the lines of Dao De Jing 42: a point, a line, a triangle whose sides divide up to the circle; the circle goes out, and a glow gathers out of the empty field into the point again.'},
 dao:{len:19,...figure,frame:.6,preview:10,lattice:{rise:[11.7,12.7],fade:[16,16.9]},disc:{rise:[11.8,13.5],shrink:13.9,table:SHRINK_FAST,tone:'#ece4d0'},track:[[0,V,'道','The Dao'],...verse(.3,1.9,3.5,5.4,12.4)],
   details:'A point, a line, a triangle whose sides divide up to the circle. The circle goes out and a warm disc comes up where four dark tiles meet, on the soft light at their corners. As the disc shrinks back to the point the view draws away: more and more tiles come into the frame, a light at every crossing, finer and finer until they are gone. It is drawn at the film\'s own framing, the frame 4.8 radii wide, because the tiles are measured against it.'},
 tile:{len:19,...figure,frame:.6,preview:10,lattice:{rise:[11.7,12.7],fade:[16,16.9]},disc:{rise:[11.8,13.5],shrink:13.9,table:SHRINK_FAST},track:[[0,V,'道','The Dao'],...verse(.3,1.9,3.5,5.4,12.4)],
   details:'A point, a line, a triangle whose sides divide up to the circle. The circle goes out and a bright disc comes up where four dark tiles meet, on the soft light at their corners. As the disc shrinks back to the point the view draws away: more and more tiles come into the frame, a light at every crossing, finer and finer until they are gone. It is drawn at the film\'s own framing, the frame 4.8 radii wide, because the tiles are measured against it.'},
 inverse:{len:17.8,line:[1.9,2.7],tri:[3.5,4.5],divide:5.35,levels:6,step:.58,move:.42,dim:[10.7,11],preview:11,
   disc:{rise:[11,12],shrink:12.6,table:{t:[0,.3,.6,.9,1.2,1.5,1.8,2.1,2.4,2.9,3.4],r:[1,.947,.807,.627,.453,.32,.213,.143,.093,.047,.043]}},track:[[0,V,'道','The Dao'],...verse(.5,1.9,3.5,5.4,11.2)],
   details:'A point. A line is drawn out from it; a third point lifts and the line is a triangle; the triangle\'s sides divide and divide, six, twelve, twenty-four, up to the circle. The circle turns over into a full disc, an afterimage, and the disc shrinks back to the point.'},
 slow:{len:32,line:[3.3,4.7],tri:[6,7.8],divide:9.1,levels:6,step:.87,move:.6,dim:[18,19.4],preview:10,disc:{rise:[19.2,21.8],shrink:23.8,table:SHRINK},track:[[0,V,'道','The Dao'],...verse(.5,3.4,6.2,9.1,19)],
   details:'The whole turn at a slower beat, thirty-two seconds: a held point, a line, a triangle, the sides dividing up to the circle; the circle turns over into a full disc, which shrinks back to the point.'},
 '3d':{len:32,line:[3.4,4.7],tri:[6,7.8],divide:9.1,levels:6,step:.87,move:.6,dim:[18,19.4],preview:10,rods:true,turn:0,half:.88,disc:{rise:[19.5,21.9],shrink:23.8,table:SHRINK,sphere:true},track:[[0,V,'道','The Dao'],...verse(.4,3.4,6.2,9.1,19.5)],
   details:'The slow cut turned in depth. Line, triangle and dividing sides are lit rods on a plane that turns as they divide and comes square as the circle closes. The circle turns over into a grain-lit sphere, which shrinks back to the point.'},
 first:{len:33,emptyUntil:1.5,line:[17.7,19],tri:[20.3,22],divide:23.4,levels:6,step:.87,move:.6,dim:[31.7,32.3],preview:24,rods:true,turn:14.3,half:.88,disc:{rise:[1.5,4],shrink:6.1,table:SHRINK,sphere:true},track:[[0,V,'道','The Dao'],...verse(14.7,17.7,20.5,23.4,32.3)],
   details:'The Dao first. A grain-lit sphere comes up out of nothing and shrinks to a point; only then the line, the triangle and the dividing sides, lit rods on a turning plane, up to the circle, which goes out.'},
 flat:{len:32,line:[13,14.4],tri:[15.7,17.4],divide:18.75,levels:6,step:.87,move:.6,dim:[27.9,29.2],preview:20,disc:{rise:[29.2,31.6],shrink:1.5,table:SHRINK},track:[[0,V,'道','The Dao'],...verse(10.4,13.1,15.8,18.9,29.1)],
   details:'The disc first, flat and unshaded. It shrinks to a point; a line is drawn out; a triangle; the sides divide up to the circle; and the circle turns over into the disc it began with.'},
 cont:{len:32,line:[13,14.4],tri:[15.7,17.4],divide:18.75,levels:6,step:.87,move:.6,dim:[27.9,29.2],preview:20,disc:{rise:[29.2,31.6],shrink:1.5,table:SHRINK},track:[...verse(0,13,15.8,18.7,28.3),[30.3,V,'道生一','The Dao gives rise to one.']],
   details:'Flat Opening with the verse running on without a break: each line is extended into the next. The disc shrinks to a point; a line; a triangle; the sides divide up to the circle; the circle turns over into the disc.'},
 myriad:{len:32,line:[16.6,17.9],tri:[19.2,20.9],divide:22.3,levels:6,step:.87,move:.6,dim:[31.3,32.8],preview:23,disc:{rise:[.7,3],shrink:5.05,table:SHRINK},track:[[0,V,'道','The Dao'],...verse(1,16.5,19.3,22.2,undefined,'Three gives rise to the ten thousand things.')],
   details:'The ring it ended on goes out and a full disc comes up in its place; the disc shrinks to a point; a line; a triangle; the sides divide up to the circle: three gives rise to the ten thousand things.'},
};
const EARLY_OF={'film-early-inversion':'inverse','film-early-geometry-of-nothing':'zero','film-early-chapter-42':'chapter','film-early-the-dao':'dao','film-early-futuro':'tile',
 'film-early-slow-cut':'slow','film-early-futuro-3d':'3d','film-early-the-dao-first':'first','film-early-flat-opening':'flat',
 'film-early-continuous-verse':'cont','film-early-ten-thousand-things':'myriad'};
// ── The solid passage, ported from the film's own script ─────────────────────
// archive/dao-sol-3d/render.py in the research repository draws the ten seconds in which the triangle lifts a fourth
// corner behind it, each face divides into four, and four again, and again, and the solid settles onto the sphere.
// This is that script's geometry, turning, lighting and wave of lit faces, with its own numbers. What is not carried
// over: the film stipples each face with a fixed grain (here each face is one tone, the mean of its stipple), and it
// cross-fades from one division to the next (here the new dividing lines are drawn out across each face).
const v3={sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]};
const solidLight=unit([-.43,-.57,.7]);
const solidMeshes=(()=>{
 const base=[0,1,2].map(k=>-Math.PI/2+k*TAU/3).map(a=>[Math.cos(a)*Math.sqrt(8/9),Math.sin(a)*Math.sqrt(8/9),1/3]).concat([[0,0,-1]]);
 const flat=base.map(p=>p.slice()),sph=base.map(p=>p.slice());
 let faces=[[0,1,2],[0,1,3],[1,2,3],[0,2,3]].map(([a,b,c])=>v3.dot(v3.cross(v3.sub(base[b],base[a]),v3.sub(base[c],base[a])),[0,1,2].map(k=>base[a][k]+base[b][k]+base[c][k]))>0?[a,b,c]:[a,c,b]);
 const out=[];
 for(let level=0;level<4;level++){
   const edge=new Map(),adj=faces.map(()=>[]);
   faces.forEach((f,k)=>{for(const [p,q] of [[f[0],f[1]],[f[1],f[2]],[f[2],f[0]]]){const e=p<q?p+','+q:q+','+p;
     if(edge.has(e)){const o=edge.get(e);adj[k].push(o);adj[o].push(k)}else edge.set(e,k)}});
   const mesh={flat:flat.map(p=>p.slice()),unit:sph.map(p=>p.slice()),faces,adj,parents:[]};
   // births need a neighbouring lit face; three seeds face the viewer; age leads to afterglow and quiet
   const centers=faces.map(f=>[0,1,2].map(k=>(mesh.unit[f[0]][k]+mesh.unit[f[1]][k]+mesh.unit[f[2]][k])/3));
   const age=new Int16Array(faces.length).fill(-1);
   for(const seed of [[0,-1,.46],[.6,.49,.5],[-.52,.48,.4]]){let best=0,bd=Infinity;centers.forEach((c,i)=>{const d=(c[0]-seed[0])**2+(c[1]-seed[1])**2+(c[2]-seed[2])**2;if(d<bd){bd=d;best=i}});age[best]=0}
   mesh.history=[];
   for(let tick=0;tick<30;tick++){
     mesh.history.push(Float32Array.from(age,a=>a>=0?Math.exp(-Math.max(0,a-1)*.31):0));
     const birth=faces.map((_,i)=>age[i]<0&&adj[i].some(j=>age[j]>=0&&age[j]<=1));
     for(let i=0;i<age.length;i++){if(age[i]>=0)age[i]++;if(birth[i])age[i]=0}}
   out.push(mesh);
   const mid=new Map(),next=[],parents=[];
   const split=(a,b)=>{const e=a<b?a+','+b:b+','+a;if(!mid.has(e)){mid.set(e,flat.length);flat.push(blend(flat[a],flat[b],.5));sph.push(unit([0,1,2].map(k=>sph[a][k]+sph[b][k])));parents.push([a,b])}return mid.get(e)};
   for(const [a,b,c] of faces){const ab=split(a,b),bc=split(b,c),ca=split(c,a);next.push([a,ab,ca],[ab,b,bc],[ca,bc,c],[ab,bc,ca])}
   mesh.parents=parents;mesh.count=mesh.flat.length;faces=next;
 }
 return out;
})();
function solidRot(x,y,z){const sx=Math.sin(x),cx=Math.cos(x),sy=Math.sin(y),cy=Math.cos(y),sz=Math.sin(z),cz=Math.cos(z);
 const A=[[cz,-sz,0],[sz,cz,0],[0,0,1]],B=[[cy,0,sy],[0,1,0],[-sy,0,cy]],C=[[1,0,0],[0,cx,-sx],[0,sx,cx]];
 const mul=(P,Q)=>P.map(r=>[0,1,2].map(j=>r[0]*Q[0][j]+r[1]*Q[1][j]+r[2]*Q[2][j]));return mul(mul(A,B),C)}
function hull2(points){                                       // the outline of a set of points seen from the front
 const p=points.map((q,i)=>[q[0],q[1],i]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]),turn=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),lo=[],hi=[];
 for(const q of p){while(lo.length>1&&turn(lo.at(-2),lo.at(-1),q)<=0)lo.pop();lo.push(q)}
 for(const q of p.slice().reverse()){while(hi.length>1&&turn(hi.at(-2),hi.at(-1),q)<=0)hi.pop();hi.push(q)}
 return lo.slice(0,-1).concat(hi.slice(0,-1)).map(q=>points[q[2]]);
}
function solidFilm(api,t,cuts){
 if(t<=.035){stroke(api,regular(3),true,null,1.6);return}
 if(t>=9.75){stroke(api,regular(96),true,null,1.5);return}
 const unfold=smooth(.31,2.65,t),morph=smooth(1.4,6.3,t),go=smooth(.15,2.85,t),home=1-smooth(6.7,8.62,t);
 const yaw=(.82*go+.53*Math.sin((t-1.8)*.52)*go)*home,pitch=(-.58*go+.22*Math.sin(t*.86)*go)*home,roll=(.15*Math.sin(t*.74)*go)*home;
 let li=0;for(const at of [2.15,3.3,4.82])if(t>=at+.52)li++;
 const dividing=li<3?smooth([2.15,3.3,4.82][li],[2.15,3.3,4.82][li]+.52,t):0;
 const gain=smooth(.32,1.43,t)*(1-smooth(7.73,9.28,t)),seedfill=smooth(.6,2.45,t),density=smooth(2.2,5.45,t),quiet=smooth(6.8,8.65,t);
 const gf=Math.max(0,(t-1.25)*4),g0=Math.min(28,Math.floor(gf)),gu=gf%1;
 // a corner's place: between the flat triangle and the sphere, lifted out of the plane, then turned (the script's own
 // coordinates have y downward; it is turned over only as it is handed to the stage)
 const placer=M=>(f,u)=>{const p=blend(f,u,morph);p[2]=1/3+(p[2]-1/3)*unfold;return [0,1,2].map(r=>M[r][0]*p[0]+M[r][1]*p[1]+M[r][2]*p[2])};
 const here=placer(solidRot(pitch,yaw,roll)),show=p=>[p[0],-p[1],p[2]],tone=v=>material(Math.max(0,Math.min(1,v*gain/246)));
 const m=solidMeshes[li],pos=m.flat.map((f,i)=>here(f,m.unit[i]));
 const lit=[],front=[];
 m.faces.forEach((f,i)=>{const a=pos[f[0]],b=pos[f[1]],c=pos[f[2]],n=unit(v3.cross(v3.sub(b,a),v3.sub(c,a)));front[i]=n[2]>=-.035;lit[i]=Math.max(0,Math.min(1,v3.dot(n,solidLight)))});
 const wave=i=>m.history[g0][i]*(1-gu)+m.history[g0+1][i]*gu,edgeTone=new Map();
 m.faces.forEach((f,i)=>{if(!front[i])return;
   const ca=wave(i),v=(10+56*lit[i]+48*ca)*(.6+.4*density)*seedfill*(1-.77*quiet),on=Math.min(1,v/220),mean=on*(87+1.17*v)+(1-on)*.16*v;   // the mean of the film's stipple
   if(api.flag('faces'))api.face(f.map(k=>show(pos[k])),tone(mean));
   const b=(37+100*lit[i]+100*ca)*(1-.76*quiet)+(li<=1?17:0);
   for(const [p,q] of [[f[0],f[1]],[f[1],f[2]],[f[2],f[0]]]){const e=p<q?p+','+q:q+','+p;edgeTone.set(e,Math.max(edgeTone.get(e)||0,b))}
   if(ca>.45&&t>2&&t<6.5){const c=[0,1,2].map(k=>(pos[f[0]][k]+pos[f[1]][k]+pos[f[2]][k])/3);api.dot(show([c[0],c[1],c[2]+.004]),.9+.7*ca,tone(180+60*ca))}
   // the next division: three lines drawn out across the face, corner of a side to corner of a side, as its sides' middles move out to the sphere
   if(dividing>0&&api.flag('edges')){const nx=solidMeshes[li+1],mids=[[f[0],f[1]],[f[1],f[2]],[f[2],f[0]]].map(([p,q])=>{
       const j=m.count+nx.parentsOf.get(p<q?p+','+q:q+','+p),own=here(nx.flat[j],nx.unit[j]),half=blend(pos[p],pos[q],.5);return blend(half,own,dividing)});
     for(let k=0;k<3;k++){const from=mids[k],to=blend(from,mids[(k+1)%3],dividing);api.line(show([from[0],from[1],from[2]+.002]),show([to[0],to[1],to[2]+.002]),tone(b),li>=2?.8:1.1)}}
 });
 if(api.flag('edges'))for(const [e,b] of edgeTone){const [p,q]=e.split(',').map(Number);api.line(show([pos[p][0],pos[p][1],pos[p][2]+.002]),show([pos[q][0],pos[q][1],pos[q][2]+.002]),tone(b),li===3?.8:1.15)}
 // the outline of the solid, and four fainter outlines as it would be seen from a little to either side
 if(api.flag('edges')){
   const nx=solidMeshes[Math.min(li+1,3)],outline=(place,ink,width)=>stroke(api,hull2(nx.flat.map((f,i)=>place(f,nx.unit[i]))).map(p=>show([p[0],p[1],.02])),true,ink,width);
   const observe=smooth(.48,1.68,t)*(1-smooth(5.85,8.2,t)),unsure=(.07+.28*observe)*(1-smooth(4.7,8.4,t));
   if(observe>.015)for(const k of [-2,-1,1,2])outline(placer(solidRot(pitch+k*unsure*.34,yaw+k*unsure*.51,roll+k*unsure*.13)),material((Math.abs(k)===1?74:42)*observe/246),.9);
   if(gain>.006)outline(here,tone(124+66*smooth(2.4,6.45,t)),1.4);
   const first=1-smooth(.27,2.14,t),last=smooth(8.02,9.6,t);
   if(first>.004)stroke(api,regular(3).map(p=>[p[0],p[1],.03]),true,material(first),1.8);
   if(last>.004)stroke(api,regular(96).map(p=>[p[0],p[1],.03]),true,material(last),1.5);
   if(cuts&&t>4.2&&t<7.6)for(const tilt of [-.6,.1,.9])stroke(api,regular(20,0,.86).map(([x,y])=>[x,y*Math.cos(tilt),y*Math.sin(tilt)]),true,material(.3),.8);   // the three cut circles of the second study: kept from the earlier redrawing, not measured
 }
}
for(let i=0;i<3;i++){const nx=solidMeshes[i+1];nx.parentsOf=new Map(solidMeshes[i].parents.map(([a,b],k)=>[a<b?a+','+b:b+','+a,k]))}
// ── The planar cells, from the film's own script and its own births ──────────
// archive/dao-sol-2d/render2d.py tiles the triangle with 1,024 small triangles and lets a lit cell wake its
// neighbours, by a rule with seeded chance in it. The births themselves are carried over as data
// (film-cells-data.js, written by running that rule); everything else here is the script's own geometry and
// numbers: the tiling warped out to the growing polygon, the lit cells and their traces, the cells that were due and
// did not light, drawn a little outside their place, and the three polygons that measure the field and come to agree.
const sidesAt=lev=>{const k=Math.min(6,Math.floor(lev)),n=3*2**k,old=regular(n),fine=regular(2*n);let u=Math.min(6,lev)-k;u=u*u*(3-2*u);
  return k>=6?regular(192):old.flatMap((p,i)=>[p,blend(blend(p,old[(i+1)%n],.5),fine[2*i+1],u)])};
function cellRadius(x,y,lev){                                 // how far out the polygon of that many sides reaches, in the direction of (x,y)
 const k=Math.min(6,Math.floor(lev)),n=3*2**k;let f=Math.min(6,lev)-k;f=f*f*(3-2*f);
 const step=TAU/n,ang=((Math.atan2(y,x)+Math.PI/2)%TAU+TAU)%TAU,rho=ang-Math.floor(ang/step)*step,odd=150*(Math.cos(step/2)*(1-f)+f);
 const a=rho<step/2?0:step/2,b=a+step/2,ra=rho<step/2?150:odd,rb=rho<step/2?odd:150;
 return ra*rb*Math.sin(b-a)/Math.max(rb*Math.sin(b-rho)+ra*Math.sin(rho-a),1e-6);
}
let cellData;
function cellField(){
 if(cellData)return cellData;
 const N=32,verts=[0,1,2].map(k=>[150*Math.cos(-Math.PI/2+TAU*k/3),150*Math.sin(-Math.PI/2+TAU*k/3)]),id=new Map(),V=[],faces=[];
 for(let i=0;i<=N;i++)for(let j=0;j<=N-i;j++){id.set(i+','+j,V.length);V.push([0,1].map(k=>((N-i-j)*verts[0][k]+i*verts[1][k]+j*verts[2][k])/N))}
 for(let i=0;i<N;i++)for(let j=0;j<N-i;j++){const a=id.get(i+','+j),b=id.get((i+1)+','+j),c=id.get(i+','+(j+1));faces.push([a,b,c]);if(i+j<N-1)faces.push([b,id.get((i+1)+','+(j+1)),c])}
 const bytes=s=>Uint8Array.from(atob(s),ch=>ch.charCodeAt(0)),A=bytes(CELL_ACTIVE),E=bytes(CELL_EXPECTED),sig=Float32Array.from(bytes(CELL_SIG),v=>v/255);
 const bitOf=(B,q)=>B[q>>3]>>(q&7)&1,active=[],expected=[],memory=[];let mem=new Float32Array(CELL_COUNT);
 for(let s=0;s<CELL_STEPS;s++){const a=new Uint8Array(CELL_COUNT),e=new Uint8Array(CELL_COUNT);
   for(let i=0;i<CELL_COUNT;i++){a[i]=bitOf(A,s*CELL_COUNT+i);e[i]=bitOf(E,s*CELL_COUNT+i)}
   mem=mem.map((m,i)=>Math.min(1,m*.79+a[i]*.6));active.push(a);expected.push(e);memory.push(mem)}
 return cellData={V,faces,sig,active,expected,memory,triR:V.map(p=>cellRadius(p[0],p[1],0))};
}
const cellShow=(p,z=0)=>[p[0]/150,-p[1]/150,z],cellTone=v=>material(clip(v/246));
// the ten-second passage, as the script draws it
function cellsFilm(api,t){
 if(t<=0){stroke(api,regular(3),true,null,1.6);return}
 if(t>=9.63){stroke(api,regular(96),true,null,1.5);return}
 const F=cellField(),lev=6*smooth(1,8.25,t),ramp=(a,b,c,d)=>smooth(a,b,t)*(1-smooth(c,d,t)),end=1-smooth(8.78,9.63,t),amt=ramp(.46,1.73,6.48,8.98)*end;
 const age=Math.max(0,(t-.45)*11.4),a=Math.floor(Math.min(108,age));let fr=Math.min(1,age-a);fr=fr*fr*(3-2*fr);
 const taper=smooth(3.7,6.4,t),due=amt*(1-smooth(3.05,6.7,t));
 const tile=F.V.map((p,i)=>{const k=cellRadius(p[0],p[1],lev)/Math.max(F.triR[i],1e-6);return [p[0]*k,p[1]*k]});
 const loop=(pts,ink,width,z)=>{for(let k=0;k<pts.length;k++)api.line(cellShow(pts[k],z),cellShow(pts[(k+1)%pts.length],z),ink,width)};
 for(let i=0;i<CELL_COUNT;i++){
   const live=(1-fr)*F.active[a][i]+fr*F.active[a+1][i],trace=(1-fr)*F.memory[a][i]+fr*F.memory[a+1][i],waits=(1-fr)*F.expected[a][i]+fr*F.expected[a+1][i];
   if(!(trace>.055||waits>.12||live>.08))continue;
   const pts=F.faces[i].map(k=>tile[k]),c=[(pts[0][0]+pts[1][0]+pts[2][0])/3,(pts[0][1]+pts[1][1]+pts[2][1])/3],v=(16*trace+164*live)*amt;
   if(v>2){const q=pts.map(p=>[c[0]+(p[0]-c[0])*(.8+.16*live),c[1]+(p[1]-c[1])*(.8+.16*live)]);
     if(api.flag('faces'))api.face(q.map(p=>cellShow(p,-.02)),cellTone(v*(.75+.25*F.sig[i])));
     if(live>.08&&api.flag('edges'))loop(q,cellTone((v+36)*.66),.8,-.01);}
   if(waits>.12&&due*waits*52>3&&api.flag('edges')){            // due and not lit: its outline, set a little outward of its place
     const out=7*(1-taper)+.5,g=pts.map(p=>[c[0]+(p[0]-c[0])*.65+c[0]/150*out,c[1]+(p[1]-c[1])*.65+c[1]/150*out]);
     loop(g,cellTone(due*waits*(52+22*F.sig[i])),.75,-.01);}
 }
 // three polygons that measure the same field from a little off, and come to agree; then lines across the inside
 const core=ramp(2.05,4.95,6.75,9.13)*end;
 if(core>0&&api.flag('edges')){const agree=smooth(4.15,8.72,t);
   for(let layer=0;layer<3;layer++){const delay=layer*.24,seen=core*smooth(2.12+delay,3.36+delay,t),n=[5,7,9][layer],rot=TAU*layer/3,pix=[14,-15,4][layer]*Math.PI/180*(1-agree);
     const far=150*.86*(.6+.28*smooth(2.8+delay,5.3+delay,t)+.12*agree),pinch=(.14-.067*layer)*(1-agree),off=[Math.cos(rot)*21*(1-agree),Math.sin(rot)*21*(1-agree)];
     const m=Array.from({length:n},(_,k)=>{const an=-Math.PI/2+rot+TAU*k/n,x=far*Math.cos(an),y=far*Math.sin(an),vx=Math.cos(pix)*x-Math.sin(pix)*y,vy=Math.sin(pix)*x+Math.cos(pix)*y,f=1/(1+pinch*vy/150);return [vx*f+off[0],vy*f+off[1]]});
     loop(m,cellTone(seen*(41+25*layer)*(1-.41*agree)),1,.01);
     const step=[2,2,4][layer];
     for(let k=0;k<n;k++){api.line(cellShow(m[k],.01),cellShow(m[(k+step)%n],.01),cellTone(seen*(43+22*(k%3))*(1-.36*agree)),.8);
       // the film paints these triangles over the cells' fills, dark and solid, so that inside them only the cells' outlines are left
       const dark=seen*(12+5*layer)*(1-.3*agree);
       if(k%2===0&&dark>1&&api.flag('faces')){const h=Math.round(Math.min(255,dark)).toString(16).padStart(2,'0');api.face([m[k],m[(k+step)%n],m[(k+2*step)%n]].map(p=>cellShow(p,-.015+.0001*(layer*10+k))),'#'+h+h+h)}}}
   const alpha=core*smooth(3.92,5.25,t)*(1-smooth(7.24,9.2,t)),outer=Array.from({length:12},(_,k)=>{const an=-Math.PI/2+TAU*k/12,x=150*Math.cos(an),y=150*Math.sin(an),r=cellRadius(x,y,lev)/150;return [x*r,y*r]});
   for(let k=0;k<12;k++){const q=outer[k],to=outer[(k+[4,5,3][k%3])%12],u=smooth(4.1+.06*k,5.15+.068*k,t);
     if(u>0)api.line(cellShow(q,.01),cellShow([q[0]+(to[0]-q[0])*u,q[1]+(to[1]-q[1])*u],.01),cellTone(alpha*(k%3?50:97)),.95);}
 }
 stroke(api,sidesAt(lev).map(p=>[p[0],p[1],.02]),true,null,1.6);
}
// the same cells as Cellular Grain shows them, without the measuring polygons: `time` is on the 32-second turn
const GRAIN_STAGE=[16.43,18.25,19.64,20.86,21.93,22.56,23.1];
function cellsGrain(api,time){
 const k=Math.max(0,GRAIN_STAGE.findLastIndex((at,i)=>i<6&&time>=at)),lev=Math.min(6,k+smooth(GRAIN_STAGE[k],GRAIN_STAGE[k+1],time));
 const F=cellField(),extent=.93*smooth(16.43,17.48,time)*(1-smooth(21.55,23.35,time)),age=Math.max(0,Math.min(94,(time-16.43)*15.6)),a=Math.floor(age);let fr=age-a;fr=fr*fr*(3-2*fr);
 if(extent>.004&&api.flag('faces')){
   const tile=F.V.map((p,i)=>{const s=cellRadius(p[0],p[1],lev)/Math.max(F.triR[i],1e-6);return [p[0]*s,p[1]*s]});
   for(let i=0;i<CELL_COUNT;i++){const live=(1-fr)*F.active[a][i]+fr*F.active[a+1][i],trace=(1-fr)*F.memory[a][i]+fr*F.memory[a+1][i],v=(64*trace+199*live)*(.79+.21*F.sig[i])*extent;
     if(v<=1)continue;
     const pts=F.faces[i].map(q=>tile[q]),c=[(pts[0][0]+pts[1][0]+pts[2][0])/3,(pts[0][1]+pts[1][1]+pts[2][1])/3],sh=.83+.11*live;
     api.face(pts.map(p=>cellShow([c[0]+(p[0]-c[0])*sh,c[1]+(p[1]-c[1])*sh],-.02)),cellTone(v));}
 }
 stroke(api,sidesAt(lev).map(p=>[p[0],p[1],.02]),true,null,1.5);
}
// ── The loop films that are a whole turn with a ten-second passage set into it ──
// The films were assembled so (archive/dao-root/assemble.py): the turn up to the triangle, then the passage, then the
// circle. Each film's beats below are measured from its frames at five frames a second.
const SIDES=[0,2.73,4.81,6.64,8.25,9.19,10];
const FLUID={t:[0,.6,.8,1,1.2,1.4,1.6,1.8,2,2.4,2.8,3.2,4,4.4],r:[1,.857,.77,.674,.58,.488,.405,.335,.272,.18,.12,.08,.046,.043]};
const allThings='Three gives rise to all things.';
const turn37={len:37,disc:{rise:[.75,2.6],shrink:5,table:SHRINK},line:[16.4,18],tri:[19.4,21],at:22.233,dim:[37,38.3],preview:23,track:[[0,V,'道','The Dao'],...verse(1,16.6,19.4,22.2,35.8,allThings)]};
const turn40={len:40.3,disc:{rise:[.7,4.5],shrink:7.2,table:SHRINK},line:[18.7,20.2],tri:[21.5,23.2],at:24.4,dim:[40.3,41.7],preview:23,track:[[0,V,'道','The Dao'],...verse(1.6,18.8,21.6,24.4,38.2,allThings)]};
const turn35={len:34.767,disc:{rise:[.7,4.9],shrink:2,table:FLUID},line:[13.2,14.6],tri:[15.9,17.6],at:18.9,dim:[34.767,36.1],preview:22,track:[[0,V,'道','The Dao'],...verse(1.5,13.2,16,19,32.6,allThings)]};
const passageOnly={len:10,only:true,preview:14,track:[[0,V,'二生三','Two gives rise to three.'],[.6,V,'三生萬物',allThings]]};
const LOOP={
 'film-sol-3d-dao-3d-faceted-study':{...passageOnly,passage:'solid',track:[[0,'','','']]},
 'film-sol-3d-dao-3d-faceted-study-v2':{...passageOnly,passage:'solid',cuts:true,track:[[0,'','','']]},
 'film-root-test-insert':{...passageOnly,passage:'sides'},
 'film-sol-2d-dao-2d-local-rules':{...passageOnly,passage:'cells',track:[[0,'','','']]},
 'film-root-test-composite':{...turn37,passage:'sides'},
 'film-root-2d-local-rules':{...turn37,passage:'cells'},
 'film-root-3d-faceted-study':{...turn37,passage:'solid'},
 'film-root-3d-slower-fill':{...turn40,passage:'solid'},
 'film-root-2d-slower-fill':{...turn40,passage:'cells'},
 'film-root-3d':{...turn40,passage:'solid'},
 'film-root-2d':{...turn40,passage:'cells'},
 'film-root-2d-fluid-inversion':{...turn35,passage:'cells'},
 'film-root-3d-fluid-inversion':{...turn35,passage:'solid'},
};
function passage(api,f,q){
 if(f.passage==='solid'){solidFilm(api,q,f.cuts);return}
 if(f.passage==='cells'){cellsFilm(api,q);return}
 // the sides alone, doubling six times; each doubling is quicker than the last, in the proportions of the film's own script
 const k=SIDES.findIndex((at,i)=>q<SIDES[i+1]);
 if(k<0||k>=6){stroke(api,regular(192),true,null,1.5);return}
 const n=3*2**k,old=regular(n),fine=regular(2*n),u=smooth(SIDES[k],SIDES[k+1],q);
 stroke(api,old.flatMap((p,i)=>[p,blend(blend(p,old[(i+1)%n],.5),fine[2*i+1],u)]),true,null,1.5);
 const dot=k===0?1:k===1?1-u:0;if(dot>.05)regular(3).forEach(p=>softDot(api,p,3*dot));
}
const sphereDots=Array.from({length:900},(_,j)=>{const z=(j+.5)/900,q=Math.sqrt(1-z*z),a=j*2.399963,p=[q*Math.cos(a),q*Math.sin(a),z];
  return [p,Math.max(0,-.5*p[0]+.55*p[1]+.67*p[2])]});
// a disc at radius r: flat, or a sphere lit from the upper left and shown by its grain
function earlyDisc(api,r,level,d){
 const pts=regular(64,0,r),px=r*api.scale;
 if(d.sphere){
   if(api.flag('faces'))api.face(pts,material(.2*level));
   if(px<7){api.dot(origin,Math.max(px,3),material(.35+.65*level));return}
   const every=Math.max(1,Math.round(900/Math.min(900,px*px/22))),size=Math.max(.7,Math.min(1.25,px/110));   // fewer grains on a smaller sphere
   for(let j=0;j<sphereDots.length;j+=every){const [p,lit]=sphereDots[j];if(lit>.03)api.dot([p[0]*r,p[1]*r,p[2]*r],size,material(level*Math.min(1,.1+1.05*lit)))}
   return}
 if(level>.001&&api.flag('faces'))api.face(pts,level>=.999?(d.tone||null):material(level));
 stroke(api,pts,true,level>=.999?(d.tone||null):material(Math.max(level,.25)),1.5);
}
function earlyFilm(api,f,t){
 if(f.only){passage(api,f,t);return}
 const L=f.len,half=f.half||.88,wd=f.rods?3:1.4,dotR=f.rods?3.6:3,point=3/api.scale,Z=f.frame||1;
 // the plane the figure is drawn on, where a film turns it in depth
 let P=Z===1?p=>p:p=>[p[0]*Z,p[1]*Z,(p[2]||0)*Z];
 if(f.turn!==undefined){const tt=t-f.turn,yaw=sample(YAW[0],YAW[1],tt)*Math.PI/180,pitch=sample(PITCH[0],PITCH[1],tt)*Math.PI/180,
     cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
   P=p=>[p[0]*cy,p[1]*cp+p[0]*sy*sp,p[1]*sp-p[0]*sy*cp];}
 // the lattice two of the films end on: its spacing follows the disc, so shrinking the disc draws the view away
 const d=f.disc;let tt=t,discR=1,discOn=false,level=1;
 if(d){const s=d.shrink<d.rise[0]?d.shrink+L:d.shrink;tt=t<d.rise[0]?t+L:t;
   if(tt<s+d.table.t.at(-1)){discOn=true;level=clip((tt-d.rise[0])/(d.rise[1]-d.rise[0]));if(tt>s)discR=sample(d.table.t,d.table.r,tt-s)}
   else discR=.043;}
 // The field two of the films end on: dark tiles with rounded corners, a narrow gap between them, and a soft light
 // where four corners meet. The disc sits on one such crossing. Measured in the film, crossing to crossing is 3.34
 // times the disc's radius at every moment, the gap is 7 parts in 100 of that, and the frame is 4.8 radii wide: so
 // as the disc shrinks the view draws away and more and more crossings come into the frame, each one a point.
 if(f.lattice&&api.flag('faces')){
   const lv=smooth(f.lattice.rise[0],f.lattice.rise[1],t)*(1-smooth(f.lattice.fade[0],f.lattice.fade[1],t));
   if(lv>.004){const sp=3.34*discR*Z,gap=.07*sp,h=sp/2-gap/2,rho=.34*h,reach=3.4,K=Math.ceil(reach/sp),edge=K*sp;   // far enough out for a tall or a wide window
     if(gap*api.scale>5){
       api.face([[-edge,-edge,-.06],[edge,-edge,-.06],[edge,edge,-.06],[-edge,edge,-.06]],material(.17*lv));        // the light between the tiles
       for(let i=-K;i<=K;i++)for(let j=-K;j<=K;j++)api.face(regular(10,0,.3*sp).map(q=>[q[0]+i*sp,q[1]+j*sp,-.055]),material(.16*lv));   // more of it where four corners meet
       const corner=[[1,1,0],[-1,1,90],[-1,-1,180],[1,-1,270]];
       for(let i=-K;i<K;i++)for(let j=-K;j<K;j++){const cx=(i+.5)*sp,cy=(j+.5)*sp,pts=[];
         for(const [sx,sy,a0] of corner)for(let q=0;q<=4;q++){const a=(a0+22.5*q)*Math.PI/180;pts.push([cx+sx*(h-rho)+rho*Math.cos(a),cy+sy*(h-rho)+rho*Math.sin(a),-.05])}
         api.face(pts,'paper');}
     }else if(api.flag('edges')){                             // too fine for corners to show: the gaps alone, as lines of the same width
       const ink=material(.15*lv),wide=Math.max(.6,gap*api.scale);
       for(let k=-K;k<=K;k++){api.line([k*sp,-edge,-.05],[k*sp,edge,-.05],ink,wide);api.line([-edge,k*sp,-.05],[edge,k*sp,-.05],ink,wide)}
     }}
 }
 if(discOn){const r=point/Z+(1-point/Z)*(discR-.043)/.957;
   if(r<=point/Z*1.05)softDot(api,origin,dotR);else earlyDisc(api,r*Z,level,d);return}
 if(f.glow&&t>=GLOW.t[0]){
   const s=sample(GLOW.t,GLOW.s,t),p=sample(GLOW.t,GLOW.p,t);
   if(t>=GLOW.t.at(-1)||s*api.scale*.45<3){softDot(api,origin);return}
   if(api.flag('faces'))for(let i=0;i<12;i++){const k=2.3-.165*i;api.face(regular(40,0,s*k).map(q=>[q[0],q[1],-.01*(12-i)]),material(p*(.05+.022*i)))}
   else softDot(api,origin);
   return}
 if(f.at!==undefined&&t>=f.at){const q=t-f.at;if(q<10)passage(api,f,q);else stroke(api,regular(96),true,null,1.5);return}
 // the circle going out; in one film this runs across the end of the loop
 const td=t<f.dim[0]-L/2?t+L:t;
 if(td>=f.dim[0]&&td<f.dim[1]){const rim=1-.75*smooth(f.dim[0],f.dim[1],td);stroke(api,regular(96).map(P),true,material(rim),wd);return}
 if(t>=f.divide){
   if(td>=f.dim[1]){if(d&&d.shrink>d.rise[0]&&t>=d.shrink)softDot(api,origin,dotR);return}   // after the circle: nothing, until the disc has come and shrunk to the point
   // each doubling takes `move` seconds of every `step`
   const step=f.step||.62,move=f.move||.42,k=Math.floor((t-f.divide)/step),dividing=k<f.levels;
   const u=smooth(0,move,t-f.divide-step*k),heavy=dividing?wd+.8:wd;      // the film's line is heavier until the last doubling is done
   if(k>=Math.min(f.levels,6))stroke(api,regular(192).map(P),true,null,heavy);
   else{const n=3*2**k,old=regular(n),fine=regular(2*n);
     stroke(api,old.flatMap((p,i)=>[p,blend(blend(p,old[(i+1)%n],.5),fine[2*i+1],u)]).map(P),true,null,heavy);}
   // the triangle's three corners keep their dots through the first doubling and lose them in the second
   const dot=k===0?1:k===1?1-u:0;if(dot>.05)regular(3).map(P).forEach(p=>softDot(api,p,dotR*dot));
   return}
 if(t>=f.tri[0]){const v=smooth(f.tri[0],f.tri[1],t),tri=regular(3);
   const pts=[blend(origin,tri[0],v),blend([half,0,0],tri[1],v),blend([-half,0,0],tri[2],v)].map(P);
   stroke(api,pts,true,null,wd);pts.forEach(p=>softDot(api,p,dotR));return}
 if(t>=f.line[0]){const reach=half*smooth(f.line[0],f.line[1],t),a=P([-reach,0,0]),b=P([reach,0,0]);
   if(api.flag('edges'))api.line(a,b,null,wd);softDot(api,a,dotR);softDot(api,b,dotR);return}
 if(t<(f.emptyUntil||0))return;
 softDot(api,origin,dotR);
}
function captionAt(list,t,cyclic){
 let result=cyclic?list.at(-1):canon[0];
 for(const entry of list){if(entry[0]>t)break;result=entry}
 return result;
}
function filmCaption(study,t,sec){
 const track=tracks[study.cue];
 if(study.film||LOOP[study.id]){const f=study.film?EARLY[study.film]:LOOP[study.id];return captionAt(f.track,sec*f.len/19.7,true).slice(2).filter(Boolean).join('\n')}
 let entry=captionAt(canon,sec,true);
 if(study.profile==='early'&&study.style==='zero'){return sec>14?'0':''}
 if(!track)return entry.slice(2).join('\n');
 if(['Wang Bi','Liu Hui','Zhuangzi'].includes(study.cue)){const last=track.filter(e=>e[0]<=sec).at(-1); if(last)entry=last;}
 else{
   entry=captionAt(track,t,true);
   const chapterStyle=['passages','coda','chaptered','mirror'].includes(study.cue);
   if(chapterStyle&&t<11.62)entry=captionAt(canon,t,true);
 }
 return [entry[2],entry[3],entry[1]].filter(Boolean).join('\n');
}
function sourceTime(sec,style){
 // Short and full-length cuts use the same native 32 s geometry with distinct retiming.
 if(['retreat','sliding','creep','reveal'].includes(style))return sec*32/19.7;
 return sample(shortTimes,longTimes,sec);
}
function openBeat(api,t,s){
 const variant=s.style;
 let r=1-.96*smooth(2.19,6.92,t),fill=smooth(.08,1.92,t);
 if(['retreat','reveal','sliding'].includes(variant)){
   r=.04+.96*Math.pow(1-clip(t/4.65),1.87);fill=smooth(0,3.25,t);
 }else if(['short','creep'].includes(variant)){
   r=1-.96*(.10*(1-Math.pow(1-clip(t/2.5),1.5))+.90*smooth(1.65,5.05,t));
 }else if(variant==='slow'){fill=smooth(0,3.2,t);r=1-.96*smooth(2.8,6.8,t)}
 else if(variant==='fluid'){r=Math.pow(.04,smooth(.9,6.2,t));fill=smooth(0,2.5,t)}
 else if(variant==='assembled'||variant==='composite'){r=Math.pow(.04,smooth(.2,6.5,t));fill=smooth(.15,1.8,t)}
 disc(api,r,fill,variant==='iris',s.profile==='grain'||Boolean(s.grain));
}
function grow(api,u,s){
 if(s.profile==='solid'){facets(api,u,s.cuts!==false);}
 else{dyadic(api,u);
   if((s.profile==='local'||s.profile==='grain')&&u<.91)localGrowth(api,u/.91);
 }
}
function filmFrame(api,s){
 const span=(s.laps||1)*32,clock=((api.t%span)+span)%span,total=clock*19.7/32,sec=total%19.7;
 const u=sec/19.7;
 if(api.flag('labels'))api.caption(filmCaption(s,total,sec));
 if(!api.flag('geometry'))return;
 if(s.film){earlyFilm(api,EARLY[s.film],u*EARLY[s.film].len);return}
 if(LOOP[s.id]&&!s.sketch){earlyFilm(api,LOOP[s.id],u*LOOP[s.id].len);return}
 if(s.profile==='early'){earlyStudy(api,u,s.style);return}
 if(s.style==='insert'){grow(api,u,s);return}
 if(s.cue==='mirror'&&Math.floor(clock/32)===7){mirrorField(api,u);return}
 const time=sourceTime(sec,s.style);
 if(time<6.95){openBeat(api,time,s);return}
 if(time<11.50){const reach=.84*smooth(6.95,9.1,time),a=[-reach,0,0],b=[reach,0,0];
   if(api.flag('edges'))api.line(a,b);softDot(api,a);softDot(api,b);return}
 if(time<16.43){const v=smooth(11.5,14,time),tri=regular(3);
   const pts=[blend(origin,tri[0],v),blend([.84,0,0],tri[1],v),blend([-.84,0,0],tri[2],v)];
   stroke(api,pts);pts.forEach(p=>softDot(api,p));return}
 if(['edge','polar','fourth','minkowski'].includes(s.profile)){
   if(sec<18.3){polygon(api,sec,s.profile);return}
 }else if(time<23.1){if(s.profile==='grain'&&!s.sketch)cellsGrain(api,time);else grow(api,smooth(16.43,23.1,time),s);return}
 if(api.flag('edges'))api.ring(origin,1,null,1.5);
 else regular(64).forEach(p=>softDot(api,p,.9));
}
// Preview turns taken from each early film's own geometry and 32-turn timeline.
const earlyPreviews = {
  zero:21, chapter:17, tile:27, dao:17, inverse:27, slow:27, '3d':27,
  flat:19, cont:22, myriad:2, first:6
};
// A film that has been redrawn from its frames keeps its address; its earlier, cut-down redrawing becomes a draft of its own.
const GRAIN_CELLS=new Set(['film-root-cellular-grain']);
const redrawn=s=>{const key=EARLY_OF[s.id],loop=LOOP[s.id];
  if(loop)return {...s,seconds:loop.len,details:s.details+(loop.only?'':' The turn\'s beats are the film\'s own, measured from its frames.')+(loop.passage==='solid'?' The solid is drawn from the film\'s own script: its turning, its light, and the wave of lit faces.':loop.passage==='cells'?' The cells are the film\'s own: its tiling, its rule, and its very sequence of births, carried over as data.':'')};
  if(GRAIN_CELLS.has(s.id))return {...s,details:s.details+' The cells are the film\'s own: its tiling, its rule, and its very sequence of births, carried over as data.'};
  return key?{...s,film:key,seconds:EARLY[key].len,details:EARLY[key].details+' Redrawn from the film\'s own frames, measured every tenth of a second.'}:s};
const firstRedrawing=s=>({...s,id:s.id+'-first-redrawing',title:s.title+' · first redrawing',sketch:true,
  details:'The gallery\'s first redrawing of '+s.title+', kept as a draft: '+s.details+(GRAIN_CELLS.has(s.id)?' Its cells are dots and small triangles, not the film\'s.':LOOP[s.id]?' Its beats were not the film\'s; where it has a solid it is a see-through wire figure, and where it has cells they are dots and small triangles.':' It leaves out the film\'s line, its triangle and the dividing sides.')});
export const studies=[...films.map(redrawn),...films.filter(s=>EARLY_OF[s.id]||LOOP[s.id]||GRAIN_CELLS.has(s.id)).map(firstRedrawing)].map(s=>{
 const laps=s.laps||1;
 const sec=s.seconds||(s.style==='insert'?10:['retreat','sliding','creep','reveal','assembled','composite'].includes(s.style)?32:s.style==='slow'&&s.group==='Dao loop films'?40.3:s.style==='fluid'?34.77:19.7);
 return {...s,period:32*laps,turnMs:sec*1000/32,
   previewTurn:s.film ? EARLY[s.film].preview : LOOP[s.id]&&!s.sketch ? LOOP[s.id].preview : s.profile==='early' ? earlyPreviews[s.style] : undefined,
   draw:api=>filmFrame(api,s)};
});
