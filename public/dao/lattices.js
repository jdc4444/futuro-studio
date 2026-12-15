import {LAND,LAND_LGM} from './earth.js';
  const eR = [Math.sqrt(2 / 3), 1 / Math.sqrt(3), 0];
  const eG = [-1 / Math.sqrt(6), 1 / Math.sqrt(3), -1 / Math.sqrt(2)];
  const eB = [-1 / Math.sqrt(6), 1 / Math.sqrt(3), 1 / Math.sqrt(2)];

  const rx = eG[2] - eB[1];
  const ry = eB[0] - eR[2];
  const rz = eR[1] - eG[0];
  const rLen = Math.hypot(rx, ry, rz);
  const AXIS = [rx / rLen, ry / rLen, rz / rLen];
  const TRACE = eR[0] + eG[1] + eB[2];
  const MAX_TILT_ANGLE = Math.atan2(rLen, TRACE - 1);

  function rotateRodrigues(v, axis, theta) {
    if (Math.abs(theta) < 1e-7) return [v[0], v[1], v[2]];
    const c = Math.cos(theta), s = Math.sin(theta);
    const dot = v[0] * axis[0] + v[1] * axis[1] + v[2] * axis[2];
    const cx = axis[1] * v[2] - axis[2] * v[1];
    const cy = axis[2] * v[0] - axis[0] * v[2];
    const cz = axis[0] * v[1] - axis[1] * v[0];
    return [
    v[0] * c + cx * s + axis[0] * dot * (1 - c),
    v[1] * c + cy * s + axis[1] * dot * (1 - c),
    v[2] * c + cz * s + axis[2] * dot * (1 - c)
    ];
  }

  const NODES = [
    { idx: 0, bits: '000', name: 'Black',   rgb: [0,0,0], hex: '#111111', parity: 'even', role: 'axis' },
    { idx: 1, bits: '001', name: 'Blue',  rgb: [0,0,1], hex: '#3b82f6', parity: 'odd',  role: 'primary' },
    { idx: 2, bits: '010', name: 'Green',   rgb: [0,1,0], hex: '#22c55e', parity: 'odd',  role: 'primary' },
    { idx: 3, bits: '011', name: 'Cyan',  rgb: [0,1,1], hex: '#06b6d4', parity: 'even', role: 'secondary' },
    { idx: 4, bits: '100', name: 'Red',   rgb: [1,0,0], hex: '#ef4444', parity: 'odd',  role: 'primary' },
    { idx: 5, bits: '101', name: 'Magenta', rgb: [1,0,1], hex: '#ec4899', parity: 'even', role: 'secondary' },
    { idx: 6, bits: '110', name: 'Yellow',  rgb: [1,1,0], hex: '#eab308', parity: 'even', role: 'secondary' },
    { idx: 7, bits: '111', name: 'White',   rgb: [1,1,1], hex: '#ffffff', parity: 'odd',  role: 'axis' }
  ];


  const WHEEL_RING = [4, 6, 2, 3, 1, 5];
  const WHEEL_SET = new Set(['4-6','2-6','2-3','1-3','1-5','4-5']);

  const CUBE_EDGES = [];
  for (let i = 0; i < 8; i++) {
    for (let j = i + 1; j < 8; j++) {
    const x = i ^ j;
    if (x === 1 || x === 2 || x === 4) {
      CUBE_EDGES.push({ i, j, isWheel: WHEEL_SET.has(`${i}-${j}`) });
    }
    }
  }

  const ODD_BASE = [4, 2, 1];   // {100 Red, 010 Green, 001 Blue}
  const EVEN_BASE = [6, 3, 5];  // {110 Yellow, 011 Cyan, 101 Magenta}

  const APEX = [2.36, 2.38];
  const TH = 16 * Math.PI / 180;
  const N1 = [Math.cos(TH), Math.sin(TH)];
  const N2 = [-Math.sin(TH), Math.cos(TH)];

  function sdf(x, y) {
    const dx = x - APEX[0], dy = y - APEX[1];
    const d1 = N1[0] * dx + N1[1] * dy;
    const d2 = N2[0] * dx + N2[1] * dy;
    return Math.max(d1, d2);
  }

  function sdfNormal(x, y) {
    const dx = x - APEX[0], dy = y - APEX[1];
    const d1 = N1[0] * dx + N1[1] * dy;
    const d2 = N2[0] * dx + N2[1] * dy;
    return d1 > d2 ? N1 : N2;
  }

  function edgeCrossing(p0, p1) {
    const v0 = sdf(p0[0], p0[1]);
    const v1 = sdf(p1[0], p1[1]);
    if ((v0 <= 0 && v1 > 0) || (v1 <= 0 && v0 > 0)) {
    const t = v0 / (v0 - v1);
    const px = p0[0] + t * (p1[0] - p0[0]);
    const py = p0[1] + t * (p1[1] - p0[1]);
    return { p: [px, py], n: sdfNormal(px, py) };
    }
    return null;
  }

  function solveCellQEF(hits, cx, cy) {

    let mx = 0, my = 0;
    for (const h of hits) { mx += h.p[0]; my += h.p[1]; }
    mx /= hits.length;
    my /= hits.length;
    const netPos = [0.4 * (cx + 0.5) + 0.6 * mx, 0.4 * (cy + 0.5) + 0.6 * my];

    const eps = 1e-4;
    let a00 = eps, a01 = 0, a11 = eps, b0 = eps * mx, b1 = eps * my;
    for (const h of hits) {
    const nx = h.n[0], ny = h.n[1];
    const rhs = nx * h.p[0] + ny * h.p[1];
    a00 += nx * nx;
    a01 += nx * ny;
    a11 += ny * ny;
    b0 += nx * rhs;
    b1 += ny * rhs;
    }
    const det = a00 * a11 - a01 * a01;
    let qx = mx, qy = my;
    if (Math.abs(det) > 1e-6) {
    qx = (a11 * b0 - a01 * b1) / det;
    qy = (a00 * b1 - a01 * b0) / det;

    qx = Math.max(cx + 0.04, Math.min(cx + 0.96, qx));
    qy = Math.max(cy + 0.04, Math.min(cy + 0.96, qy));
    }
    return { netPos, qefPos: [qx, qy] };
  }

  function grad2(ix, iy) {

    const h = Math.imul(ix * 374761393 + iy * 668265263, 1274126177) >>> 0;
    const dirs = [[1,0],[-1,0],[0,1],[0,-1],[0.707,0.707],[-0.707,0.707],[0.707,-0.707],[-0.707,-0.707]];
    return dirs[h & 7];
  }

  function fade(t) { return t * t * t * (t * (t * 6 - 15) + 10); }

  function perlin2D(x, y) {
    const X = Math.floor(x), Y = Math.floor(y);
    const xf = x - X, yf = y - Y;
    const u = fade(xf), v = fade(yf);
    const g00 = grad2(X, Y), g10 = grad2(X + 1, Y), g01 = grad2(X, Y + 1), g11 = grad2(X + 1, Y + 1);
    const n00 = g00[0] * xf + g00[1] * yf;
    const n10 = g10[0] * (xf - 1) + g10[1] * yf;
    const n01 = g01[0] * xf + g01[1] * (yf - 1);
    const n11 = g11[0] * (xf - 1) + g11[1] * (yf - 1);
    const nx0 = n00 + u * (n10 - n00);
    const nx1 = n01 + u * (n11 - n01);
    return nx0 + v * (nx1 - nx0);
  }

  function simplex2D(x, y) {
    const F2 = 0.5 * (Math.sqrt(3) - 1);
    const G2 = (3 - Math.sqrt(3)) / 6;
    const s = (x + y) * F2;
    const i = Math.floor(x + s), j = Math.floor(y + s);
    const t = (i + j) * G2;
    const x0 = x - (i - t), y0 = y - (j - t);
    const i1 = x0 > y0 ? 1 : 0, j1 = x0 > y0 ? 0 : 1;
    const x1 = x0 - i1 + G2, y1 = y0 - j1 + G2;
    const x2 = x0 - 1 + 2 * G2, y2 = y0 - 1 + 2 * G2;

    let n0 = 0, n1 = 0, n2 = 0;
    let t0 = 0.5 - x0 * x0 - y0 * y0;
    if (t0 > 0) { t0 *= t0; const g = grad2(i, j); n0 = t0 * t0 * (g[0] * x0 + g[1] * y0); }
    let t1 = 0.5 - x1 * x1 - y1 * y1;
    if (t1 > 0) { t1 *= t1; const g = grad2(i + i1, j + j1); n1 = t1 * t1 * (g[0] * x1 + g[1] * y1); }
    let t2 = 0.5 - x2 * x2 - y2 * y2;
    if (t2 > 0) { t2 *= t2; const g = grad2(i + 1, j + 1); n2 = t2 * t2 * (g[0] * x2 + g[1] * y2); }
    return 70 * (n0 + n1 + n2);
  }

  function ringSDF(x, y) {
    const r = Math.hypot(x, y);
    const ang = Math.atan2(y, x);
    const gapAng = 0.6; // ~34 deg
    let dAng = ang - gapAng;
    while (dAng > Math.PI) dAng -= 2 * Math.PI;
    while (dAng < -Math.PI) dAng += 2 * Math.PI;

    const openHalf = 0.55;
    if (Math.abs(dAng) < openHalf) {

    const c1 = [0.56 * Math.cos(gapAng + openHalf), 0.56 * Math.sin(gapAng + openHalf)];
    const c2 = [0.56 * Math.cos(gapAng - openHalf), 0.56 * Math.sin(gapAng - openHalf)];
    return Math.min(Math.hypot(x - c1[0], y - c1[1]), Math.hypot(x - c2[0], y - c2[1])) - 0.125;
    }
    return Math.abs(r - 0.56) - 0.125;
  }

  function buildSparseTree(x0, y0, size, depth) {

    const cx = x0 + size * 0.5, cy = y0 + size * 0.5;
    const d = ringSDF(cx, cy);
    const diag = size * Math.SQRT2 * 0.55;
    if (Math.abs(d) > diag || depth >= 4) {
    return [{ x0, y0, size, depth, nearSurface: Math.abs(d) <= diag * 1.15, inside: d <= 0 }];
    }
    const h = size * 0.5;
    return [
    ...buildSparseTree(x0, y0, h, depth + 1),
    ...buildSparseTree(x0 + h, y0, h, depth + 1),
    ...buildSparseTree(x0, y0 + h, h, depth + 1),
    ...buildSparseTree(x0 + h, y0 + h, h, depth + 1)
    ];
  }
  const SPARSE_LEAVES = buildSparseTree(-1, -1, 2, 0);

  const SPLATS = [];
  {
    const gapAng = 0.6, openHalf = 0.55;
    const startA = gapAng + openHalf;
    const endA = gapAng + 2 * Math.PI - openHalf;
    const K = 11;
    for (let k = 0; k < K; k++) {
    const t = k / (K - 1);
    const a = startA + t * (endA - startA);
    SPLATS.push({
      cx: 0.56 * Math.cos(a),
      cy: 0.56 * Math.sin(a),
      angle: a + Math.PI * 0.5, // tangent along the ring!
      rx: 0.19,         // stretched long along the surface tangent!
      ry: 0.105         // tight across the thickness!
    });
    }
  }

  const MODES = {
    shaddai: {
    kind: 'word', rtl: true,
    caption: 'שדי (Shaddai — “Almighty”) · As written at bottom-right of Sefer Raziel',
    glyphs: [
      { hebrew: 'י', label: 'Yod (i)', cx: 165, cy: 108, strokes: ['M -18 -24 L 6 -24 L 6 2'], rings: [[-18, -24], [6, 2]] },
      { hebrew: 'ד', label: 'Dalet (d)', cx: 295, cy: 108, strokes: ['M -34 -24 L 24 -24', 'M 10 -24 L 10 30'], rings: [[-34, -24], [24, -24], [10, 30]] },
      { hebrew: 'ש', label: 'Shin (sh)', cx: 435, cy: 108, strokes: ['M -38 -24 C -36 30, 2 34, 38 -24', 'M 0 -24 C -2 4, -8 14, -14 22'], rings: [[-38, -24], [0, -24], [38, -24]] }
    ],
    flanks: [
      { cx: 68, cy: 108, strokes: ['M -18 -18 L 18 18', 'M 18 -18 L -18 18'], rings: [[-18,-18],[18,18],[18,-18],[-18,18]] },
      { cx: 532, cy: 108, strokes: ['M 0 -28 L 0 28', 'M -16 -12 L 16 -12', 'M -16 12 L 16 12'], rings: [[0,-28],[0,28],[-16,-12],[16,-12],[-16,12],[16,12]] }
    ]
    },
    yhwh: {
    kind: 'word', rtl: true,
    caption: 'יהוה (YHWH — The Tetragrammaton) · Rendered in ring-letter angelic style',
    glyphs: [
      { hebrew: 'ה', label: 'He (h)', cx: 145, cy: 108, strokes: ['M -24 -24 L 22 -24 L 22 28', 'M -16 -4 L -16 28'], rings: [[-24, -24], [22, 28], [-16, -4], [-16, 28]] },
      { hebrew: 'ו', label: 'Vav (w)', cx: 255, cy: 108, strokes: ['M -10 -24 L 6 -24 L 6 28'], rings: [[-10, -24], [6, 28]] },
      { hebrew: 'ה', label: 'He (h)', cx: 360, cy: 108, strokes: ['M -24 -24 L 22 -24 L 22 28', 'M -16 -4 L -16 28'], rings: [[-24, -24], [22, 28], [-16, -4], [-16, 28]] },
      { hebrew: 'י', label: 'Yod (y)', cx: 460, cy: 108, strokes: ['M -16 -24 L 6 -24 L 6 2'], rings: [[-16, -24], [6, 2]] }
    ],
    flanks: [
      { cx: 58, cy: 108, strokes: ['M -15 -15 L 15 15', 'M 15 -15 L -15 15'], rings: [[-15,-15],[15,15],[15,-15],[-15,15]] },
      { cx: 542, cy: 108, strokes: ['M -15 -15 L 15 15', 'M 15 -15 L -15 15'], rings: [[-15,-15],[15,15],[15,-15],[-15,15]] }
    ]
    },
    seals: {
    kind: 'seals', rtl: false,
    caption: 'Four non-verbal charaktêres taken directly from the Sefer Raziel page',
    glyphs: [
      { hebrew: '', label: 'Ringed X', cx: 95, cy: 108, baseStrokes: ['M -26 -26 L 26 26'], extraStrokes: ['M 26 -26 L -26 26'], rings: [[-26,-26],[26,26],[26,-26],[-26,26]] },
      { hebrew: '', label: '3-Rung Ladder', cx: 232, cy: 108, baseStrokes: ['M -26 -26 L -26 26', 'M 26 -26 L 26 26'], extraStrokes: ['M -26 -20 L 26 -20', 'M -26 0 L 26 0', 'M -26 20 L 26 20'], rings: [[-26,-20],[26,-20],[-26,0],[26,0],[-26,20],[26,20]] },
      { hebrew: '', label: '6-Spoke Star', cx: 372, cy: 108, baseStrokes: ['M 0 -30 L 0 30'], extraStrokes: ['M -26 -15 L 26 15', 'M 26 -15 L -26 15'], rings: [[0,-30],[0,30],[-26,-15],[26,15],[26,-15],[-26,15]] },
      { hebrew: '', label: 'Triple Staff', cx: 508, cy: 108, baseStrokes: ['M 0 -36 L 0 36'], extraStrokes: ['M -24 -18 L 24 -18', 'M -24 0 L 24 0', 'M -24 18 L 24 18'], rings: [[0,-36],[0,36],[-24,-18],[24,-18],[-24,0],[24,0],[-24,18],[24,18]] }
    ],
    flanks: []
    }
  };


// Live projections of the archived Carbon CS studies. Every temporal input is supplied by the shared odometer.
const TAU = 2*Math.PI;
const O = [0,0,0], warm='#e9a75b', cool='#508ad3', faint='#80868e', green='#4ba886';
const scale=(p,k)=>p.map(v=>v*k);
const mix=(p,q,t)=>p.map((x,i)=>x+(q[i]-x)*t);
const range=n=>Array.from({length:n},(_,i)=>i);
const cube=range(8).map(n=>[1,2,4].map(k=>n&k?1:-1));
const axes=range(6).map(n=>range(3).map(k=>k===(n>>1)?(n%2?1:-1):0));
const word=n=>n.toString(2).padStart(3,'0');
const pop=n=>word(n).replace(/0/g,'').length;
function loop(a,points,color=null,width=1){points.forEach((p,i)=>a.line(p,points[(i+1)%points.length],color,width))}
function path(a,points,c=null,w=1){for(let i=1;i<points.length;i++)a.line(points[i-1],points[i],c,w)}
function graph(a,pts,d=1,color=null,w=1){pts.forEach((p,i)=>{for(let j=0;j<i;j++)if(pop(i^j)===d)a.line(p,pts[j],color,w)})}
function panel(k,p,sz=.46){return [(k?0.65:-0.65)+p[0]*sz,p[1]*sz,(p[2]||0)*sz]}
function rot3([x,y,z=0],yaw,pitch){
  const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),v=sy*x+cy*z;
  return [cy*x-sy*z,cp*y-sp*v,cp*v+sp*y];
}
function panel3D(k,p,sz,yaw,pitch){return panel(k,rot3(p,yaw,pitch),sz)}
function caption(a,s){if(a.flag('labels'))a.caption(s)}
function gray(v){const c=Math.round(Math.max(0,Math.min(1,v))*255);return 'rgb('+c+','+c+','+c+')'}
function hexMix(c,d,t){const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));return 'rgb('+mix(rgb(c),rgb(d),t).map(Math.round).join(',')+')'}
function band(a,p,q,c,d,w){for(let i=0;i<12;i++)a.line(mix(p,q,i/12),mix(p,q,(i+1)/12),hexMix(c,d,(i+.5)/12),w)}
const colorViews=[
  {id:'tilted-grayscale-pillar',title:'Grayscale Pillar',tilt:1,yaw:-.38,pitch:.24},
  {id:'top-down-color-wheel',title:'Six-Part Color Wheel',tilt:1,yaw:0,pitch:Math.PI/2},
  {id:'untilt-rgb-cube',title:'Three-Axis Color Cube',tilt:0,yaw:-.55,pitch:.42},
  // An alt of the Six-Part Color Wheel (same sightline, one tweak): the lit corner is an answer, and a hairline
  // through the center finds its afterimage, the corner with all three bits turned over.
  {id:'first-question-favourite-colour',title:'First question · What is your favourite color?',tilt:1,yaw:0,pitch:Math.PI/2,ask:true,
   details:'An alt of the Six-Part Color Wheel: the color cube seen straight down its dark–white diagonal. Each turn lights the next three-bit corner as an answer; click a color to give your own. A hairline through the center finds its afterimage, the corner whose three bits are all turned over (7 − n). Black and white answer from the same point.'}
];
const asking={at:null,turn:-1,pts:null};
// Apply the archived view rotation before the user's optional free orbit.
function rgbDraw(a,view){
  const u=(a.t%32)/8;
  const tilt=view?view.tilt:Math.min(1,u,4-u);
  const wheel=view?0:Math.max(0,1-Math.abs(u-2.5)*2)*Math.PI/2;
  const pts=NODES.map(n=>{
    const p=rotateRodrigues(n.rgb.map(v=>(v-.5)*1.22),AXIS,MAX_TILT_ANGLE*tilt);
    if(!view)return rotateRodrigues(p,[1,0,0],wheel);
    const [x,y,z]=p,cy=Math.cos(view.yaw),sy=Math.sin(view.yaw),cp=Math.cos(view.pitch),sp=Math.sin(view.pitch);
    const depth=-x*sy+z*cy;
    return [x*cy+z*sy,y*cp-depth*sp,y*sp+depth*cp];
  });
  CUBE_EDGES.filter(e=>!e.isWheel).forEach(e=>a.line(pts[e.i],pts[e.j],faint,.8));
  for(const [tri,top,c] of [[ODD_BASE,7,'#ef4444'],[EVEN_BASE,0,'#06b6d4']]){
    a.face(tri.map(i=>pts[i]),c+'24');loop(a,tri.map(i=>pts[i]),c,1.3);
    if(a.flag('trails'))tri.forEach(i=>a.line(pts[i],pts[top],c,.8));
  }
  WHEEL_RING.forEach((i,k)=>{const j=WHEEL_RING[(k+1)%6];band(a,pts[i],pts[j],NODES[i].hex,NODES[j].hex,2.7)});
  band(a,pts[0],pts[7],'#111111','#ffffff',3.7);
  const ask=Boolean(view&&view.ask);
  if(ask){asking.pts=pts;if(asking.at!==null&&a.turn!==asking.turn)asking.at=null}
  const lit=ask&&asking.at!==null?asking.at:a.turn%8;
  a.dot(O,3.7,'#808080');pts.forEach((p,i)=>a.dot(p,i===lit?7:5,NODES[i].hex));
  if(ask){a.line(pts[lit],pts[7-lit],faint,.8);a.ring(pts[7-lit],.075,NODES[7-lit].hex,1)}
  caption(a,word(lit)+' · '+NODES[lit].name+' · '+(ask?'afterimage '+word(7-lit)+' · '+NODES[7-lit].name:view?view.title:wheel>.9?'wheel':tilt>.8?'grayscale pillar':'RGB cube'));
}
// The answer is given on the figure: the nearest corner. Black and white share the center, so a click there takes turns.
function answerColor(ev){
  if(!asking.pts)return false;
  let best=-1,bd=Infinity;
  asking.pts.forEach((p,i)=>{const q=ev.projectPoint(p),d=Math.hypot(q[0]-ev.x,q[1]-ev.y);if(d<bd-1e-6){bd=d;best=i}});
  if(best<0||bd>34)return false;
  if((best===0||best===7)&&asking.at===best)best=7-best;
  asking.at=best;asking.turn=ev.turn;return true;
}
function morton(a){
  const n=a.turn%9,blend=n===8?Math.min(1,a.phase*2):0;
  for(let side=0;side<2;side++){
    const pts=cube.slice(0,Math.min(8,n+1)).map(p=>panel3D(side,p.map(x=>x*(1-.72*blend)-.62*blend),.36,.52,.44));
    side?graph(a,pts,2,warm,1.6):path(a,pts,cool,2);
    pts.forEach((p,i)=>a.dot(p,3.2,side?(pop(i)%2?warm:cool):null));
    if(n===8){const parent=cube.map(p=>panel3D(side,p,.36,.52,.44));graph(a,parent,1,faint,.8);a.dot(parent[1],6)}
  }
  caption(a,n===8?'1000 · carry to the parent cell':'Morton path / parity tetrahedra · '+word(n));
}
const t3=[[0,0,2],[1,0,2],[0,1,2],[1,0,1],[0,1,1],[.5,.5,.5],[1,0,0],[0,1,0],[1,1,0],[1,1,-.82]];
const paths=[[1,2],[1,3],[1,6],[2,3],[2,4],[2,6],[3,5],[3,6],[4,5],[4,6],[4,7],[5,6],[5,8],[6,7],[6,8],[6,9],[7,8],[7,9],[7,10],[8,9],[8,10],[9,10]];
const names=['Keter','Chokhmah','Binah','Chesed','Gevurah','Tiferet','Netzach','Hod','Yesod','Malkhut'];
const treeCompareViews=[
  {id:'binary-vs-tree',title:'Cube and Tree · Three pillars',yaw:Math.PI/4,pitch:Math.atan(1/Math.sqrt(2)),tag:'three pillars'},
  {id:'binary-vs-tree-flat',title:'Cube and Tree · Square face',yaw:0,pitch:0,tag:'square face · two columns'},
  {id:'binary-vs-tree-3d',title:'Cube and Tree · Oblique tower',yaw:.58,pitch:.28,tag:'stacked cubes in depth'},
];
function treeCompare(a,view=treeCompareViews[0]){
  const verts=cube.map(p=>panel3D(0,p,.36,view.yaw,view.pitch));
  graph(a,verts,1,faint);if(a.flag('trails'))graph(a,verts,2,cool,.8);
  verts.forEach((p,i)=>a.dot(p,3+(i===a.turn%8?2:0)));
  const tPt=([i,j,k])=>panel3D(1,[i-.5,k-.78,j-.5],.52,view.yaw,view.pitch);
  for(const k of [0,1,2]){
    loop(a,[[0,0,k],[1,0,k],[1,1,k],[0,1,k]].map(tPt),k===0?cool:faint,.65);
    if(k<2)for(const [i,j] of [[0,0],[1,0],[1,1],[0,1]])a.line(tPt([i,j,k]),tPt([i,j,k+1]),k===0?cool:faint,.65);
  }
  const pts=t3.map(tPt);
  paths.forEach(([i,j])=>a.line(pts[i-1],pts[j-1],faint));pts.forEach((p,i)=>a.dot(p,i===a.turn%10?6:3,i===5?warm:i>=6&&i<=8?cool:i===9?green:null));
  caption(a,word(a.turn%8)+' · '+names[a.turn%10]+' · '+view.tag);
}
// The mother's line (mtDNA) from its root to today, one split per turn, oldest first.
// Ages in thousands of years: Behar et al. 2012, AJHG 90:675, supplement Table S5 (PAML ages).
// Height is time (root at the top, today at the bottom); a living line branches down to the rim of today.
const MT=[
  ['root',null,176.7,'the root mother (RSRS)','11,300'],
  ["L1'2'3'4'5'6",0,153.0,"L1–L6 part from L0",'10,500'],
  ["L2'3'4'5'6",1,139.2,"L2–L6 part from L1",'9,700'],
  ['L0',0,136.3,'L0, the oldest living line','11,800',1],
  ['L1',1,128.5,'L1','11,100',1],
  ["L2'3'4'6",2,111.2,'L2, L3, L4, L6 part from L5','8,100'],
  ['L5',2,110.8,'L5','11,800',1],
  ['L2',5,88.5,'L2','7,800',1],
  ["L3'4'6",5,71.4,'L3, L4, L6 part from L2','6,200'],
  ["L3'4",8,64.4,'L3 and L4 part from L6','5,100'],
  ['L4',9,79.0,'L4, older than its parent in this table','7,400',1],
  ['L3',9,67.3,'L3, mother of everyone outside Africa','4,400'],
  ['L6',8,22.3,'L6','6,200',1],
  ['N',11,58.9,'N','2,400',0,1],
  ['R',13,56.5,'R, inside N','2,100',0,1],
  ['M',11,49.6,'M','1,800',0,1],
  ['B',14,49.5,"B (B4'5), from R",'6,600',1,2],
  ['D',15,38.4,'D, from M','4,700',1,2],
  ['X',13,31.7,'X, from N','11,700',1,2],
  ['A',13,24.2,'A, from N','4,900',1,2],
  ['C',15,23.9,'C, from M','4,800',1,2]
];
// The father's line (Y-DNA): YFull YTree (yfull.com/tree), each split's TMRCA in thousands of years, as read
// on December 14, 2026. A0's own depth was not read, so A0-T carries only A1 here. Rows are
// [name, parent, age, words, ±, living line, tint]; tint 0 stays in Africa, 1 leaves it, 2 reached the Americas.
const YT_ROWS=[
  ['root',null,235.9,'the root father (A00 parts from A0-T)','',0,0],
  ['A0-T','root',161.3,"A0-T (A0's own depth not read)",'',0,0],
  ['A1','A0-T',133.4,'A1','',0,0],
  ['A1b','A1',130.7,'A1b','',0,0],
  ['A1b1','A1b',125.4,'A1b1','',1,0],
  ['BT','A1b',88.0,'BT','',0,0],
  ['B','BT',84.8,'B','',1,0],
  ['CT','BT',68.5,'CT, father of everyone outside Africa','',0,1],
  ['CF','CT',65.9,'CF','',0,1],
  ['DE','CT',65.2,'DE','',0,1],
  ['D','DE',56.5,'D','',1,1],
  ['E','DE',52.3,'E, mostly in Africa','',1,0],
  ['C','CF',48.8,'C','',1,1],
  ['F','CF',48.8,'F','',0,1],
  ['GHIJK','F',48.5,'GHIJK','',0,1],
  ['IJK','GHIJK',47.2,'IJK','',0,1],
  ['H','GHIJK',45.6,'H','',1,1],
  ['K','IJK',45.4,'K','',0,1],
  ['K2','K',45.4,'K2','',0,1],
  ['K2b','K2',44.3,'K2b','',0,1],
  ['S','K2b',44.3,'S','',1,1],
  ['IJ','IJK',42.9,'IJ','',0,1],
  ['LT','K',42.6,'LT','',0,1],
  ['P','K2b',41.5,'P','',0,1],
  ['A00','root',37.6,'A00, the oldest living line','',1,0],
  ['NO','K2',36.8,'NO','',0,1],
  ['J','IJ',31.6,'J','',1,1],
  ['O','NO',30.5,'O','',1,1],
  ['P1','P',28.7,"P1 (YFull's P-P226), where Q and R part; between it and P, YFull has four more forks (P-V1651, P-M1254, P-P337, P-P284) whose other branches this tree leaves out",'',0,1],
  ['Q','P1',28.7,'Q, the American father line','',1,2],
  ['R','P1',28.2,"R, whose oldest sample is the Mal'ta boy by Lake Baikal",'',1,1],
  ['I','IJ',27.5,'I','',1,1],
  ['T','LT',26.9,'T','',1,1],
  ['G','GHIJK',25.2,'G','',1,1],
  ['L','LT',23.1,'L','',1,1],
  ['N','NO',22.0,'N','',1,1],
  ['M','K2b',10.8,'M','',1,1],
  ['A1a','A1',9.9,'A1a','',1,0]
];
// Each line: rows as [name, parent index, age, words, ±, living, tint], the rim order of its living lines,
// the root's age, the time rings, and the closing words.
function lineOf(rows,leafOrder,levels,end,o={}){
  const R=o.R||rows[0][2],cx=o.cx||0,rad=o.rad||.85,[x0,x1]=o.xs||[-.95,.95],kids=j=>rows.map((n,k)=>n[1]===j?k:-1).filter(k=>k>=0);
  const under=j=>rows[j][5]?[j]:kids(j).flatMap(under);
  const leaves=leafOrder||under(0);
  const y=age=>.96-1.51*(1-age/R),r=age=>rad*(1-age/R);
  const at3=rows.map((n,i)=>{const th=under(i).map(j=>leaves.indexOf(j)*TAU/leaves.length),ang=th.reduce((s,x)=>s+x,0)/th.length;
    return age=>[cx+r(age)*Math.cos(ang),y(age),r(age)*Math.sin(ang)]});
  const at2=rows.map((n,i)=>{const xs=under(i).map(j=>x0+(x1-x0)*leaves.indexOf(j)/(leaves.length-1)),x=xs.reduce((s,v)=>s+v,0)/xs.length;
    return age=>[x,y(age),0]});
  return {rows,R,y,r,cx,at3,at2,levels,end,tint:i=>rows[i][6]===2?green:rows[i][6]===1?warm:cool};
}
const MT_ROWS=MT.map(n=>[n[0],n[1],n[2],n[3],n[4],n[5]||0,n[6]||0]),MT_RIM=[3,4,6,7,12,10,20,17,19,18,16];
const YT_IDX=YT_ROWS.map(n=>[n[0],YT_ROWS.findIndex(m=>m[0]===n[1]),n[2],n[3],n[4],n[5],n[6]]).map(n=>[n[0],n[1]<0?null:n[1],...n.slice(2)]);
const MOTHER=lineOf(MT_ROWS,MT_RIM,[150,100,50,0],'A, B, C, D, X are the five American mother lines · Behar 2012');
const FATHER=lineOf(YT_IDX,null,[200,150,100,50,0],'Q is the American father line · YFull YTree');
// One clock for both lines: the father's root sets the scale; mother at left, father at right.
const BOTH_R=YT_IDX[0][2],BOTH_GAP=2/31;
const BOTH=[lineOf(MT_ROWS,MT_RIM,[150,100,50,0],'',{R:BOTH_R,cx:-.52,rad:.40,xs:[-.95,-.95+1.9*10/31]}),
  lineOf(YT_IDX,null,[200,150,100,50,0],'',{R:BOTH_R,cx:.52,rad:.40,xs:[-.95+1.9*12/31,.95]})];
const BOTH_STEPS=(()=>{const out=[],q=[0,0];while(q[0]<BOTH[0].rows.length||q[1]<BOTH[1].rows.length){
  const s=q[0]>=BOTH[0].rows.length?1:q[1]>=BOTH[1].rows.length?0:BOTH[1].rows[q[1]][2]>BOTH[0].rows[q[0]][2]?1:0;out.push([s,q[s]++])}return out})();
function lineFrame(a,L,flat,full){
  const {rows,R,y,r,cx,levels}=L;
  for(const age of levels){if(age>R)continue;
    if(flat){if(full)a.line([-1.02,y(age),0],[1.02,y(age),0],faint,.5)}
    else loop(a,range(48).map(k=>[cx+r(age)*Math.cos(k*TAU/48),y(age),r(age)*Math.sin(k*TAU/48)]),faint,.5);
  }
  if(!flat)a.line([cx,y(rows[0][2]),0],[cx,y(0),0],faint,.5);
}
function lineGrow(a,L,i,f,flat){
  const at=flat?L.at2:L.at3,rows=L.rows;
  if(!i){if(f>0)a.dot(at[0](rows[0][2]),3,cool,false);return}
  const [,p,age,,,leaf]=rows[i],c=L.tint(i);
  const P=at[p](rows[p][2]),Q=at[i](age),pts=flat?[P,[Q[0],P[1],0],Q]:[P,Q];if(leaf)pts.push(at[i](0));
  const seg=pts.slice(1).map((q,j)=>Math.hypot(...q.map((x,m)=>x-pts[j][m])));
  let left=f*seg.reduce((s,x)=>s+x,0);
  for(let j=0;j<seg.length&&left>0;j++){const u=Math.min(1,left/seg[j]);a.line(pts[j],mix(pts[j],pts[j+1],u),c,.9);left-=seg[j]}
  if(f>=1){a.dot(Q,2.6,c,false);if(leaf)a.dot(pts[pts.length-1],2.2,c)}
}
const yearsAgo=age=>Math.round(age*1000).toLocaleString('en')+' years ago';
function lineTree(a,L,flat){
  const rows=L.rows;
  lineFrame(a,L,flat,true);
  a.dot((flat?L.at2:L.at3)[0](L.R),3,cool,false);
  const last=rows.length-1,k=Math.min(a.turn,last);
  for(let i=1;i<rows.length;i++){const f=Math.max(0,Math.min(1,a.t-i+1));if(f)lineGrow(a,L,i,f,flat)}
  if(k>0)a.ring((flat?L.at2:L.at3)[k](rows[k][2]),.04,L.tint(k),.8);
  const n=rows[k];
  caption(a,k+' of '+last+' · '+n[3]+' · '+yearsAgo(n[2])+(k===last&&a.turn>=last?' · '+L.end:n[4]?' (± '+n[4]+')':''));
}
function bothLines(a,flat){
  BOTH.forEach((L,s)=>lineFrame(a,L,flat,!s));
  const last=BOTH_STEPS.length-1,k=Math.min(a.turn,last);
  BOTH_STEPS.forEach(([s,i],j)=>{const f=Math.max(0,Math.min(1,a.t-j+(j?1:2)));if(f)lineGrow(a,BOTH[s],i,f,flat)});
  const [s,i]=BOTH_STEPS[k],L=BOTH[s],n=L.rows[i];
  a.ring((flat?L.at2:L.at3)[i](n[2]),.04,L.tint(i),.8);
  caption(a,k+' of '+last+' · '+(s?'father':'mother')+' · '+n[3]+' · '+yearsAgo(n[2])+(k===last&&a.turn>=last?' · the American lines: mother A, B, C, D, X; father Q':''));
}
const motherLine=a=>lineTree(a,MOTHER,false);
// One organic tree: one people as the trunk, the father's root branching from it first and the mother's later;
// time runs up, Africa sits by the trunk and each side reaches outward to the Americas. Mother left, father right.
const ORG_TOP=300,ORG_FOOT=-.62,orgYAt=top=>age=>ORG_FOOT+1.32*(1-age/top);
const ORG=[MT_ROWS,YT_IDX].map((rows,side)=>{
  const kids=j=>rows.map((n,k)=>n[1]===j?k:-1).filter(k=>k>=0),under=j=>rows[j][5]?[j]:kids(j).flatMap(under);
  const key=j=>{const l=under(j);return l.reduce((s,k)=>s+rows[k][6],0)/l.length};
  const order=j=>rows[j][5]?[j]:kids(j).sort((u,v)=>key(u)-key(v)).flatMap(order);
  const leaves=order(0),dir=side?1:-1;
  const x=rows.map((n,i)=>{if(!i)return 0;const l=under(i);return dir*l.reduce((s,k)=>s+.1+.85*leaves.indexOf(k)/(leaves.length-1),0)/l.length});
  const w=rows.map((n,i)=>.5+.8*Math.sqrt(under(i).length/leaves.length));
  return {rows,x,w,side,tint:i=>rows[i][6]===2?green:rows[i][6]===1?warm:cool};
});
// The father's 95% ranges, from YFull's YTree pages (each node's "TMRCA CI 95%"), read December 14, 2026, in thousands of years.
const YT_CI={'root':[228.3,243.7],'A0-T':[152.9,169.9],'A1':[127.8,139],'A1b':[125.1,136.4],'A1b1':[119.7,131.2],'BT':[83.6,92.5],'B':[79.4,90.3],'CT':[65.2,71.8],'CF':[62.7,69.1],'DE':[62.1,68.3],'D':[54.6,58.4],'E':[48.4,56.3],'C':[46.4,51.3],'F':[46.3,51.4],'GHIJK':[46.2,50.9],'IJK':[44.6,49.7],'H':[42.9,48.4],'K':[41.4,49.6],'K2':[41.4,49.6],'K2b':[43,45.4],'S':[43,45.4],'IJ':[40.3,45.7],'LT':[39.7,45.5],'P':[40.9,42],'P1':[26.5,31],'A00':[33.1,42.2],'NO':[34.3,39.3],'J':[29.2,34],'O':[28.7,32.4],'Q':[26.5,31],'R':[25.9,30.5],'I':[25.2,29.8],'T':[24.5,29.3],'G':[23.3,27.2],'L':[20.8,25.5],'N':[19.8,24.3],'M':[9.3,12.4],'A1a':[8.5,11.5]};
// Each fork's likely range: the mother's from Behar's SD (estimate ± 1.96 SD, about 95%), the father's from YFull.
const ORG_RANGE=[MT_ROWS.map(n=>{const sd=+String(n[4]).replace(/,/g,'')/1000*1.96;return [n[2]-sd,n[2]+sd]}),YT_IDX.map(n=>YT_CI[n[0]])];
const kyr=v=>(Math.round(v*10)*100).toLocaleString('en');
// Dated ancient people whose lines leave the tree: [side, name, the fork their line leaves, the next fork down their
// branch (or null when they sit on that fork's own living line), dated from, to (thousands of years), words].
// Read December 14, 2026 from Wikipedia (Ust'-Ishim man, Peștera cu Oase, Anzick-1, Tianyuan man, Mal'ta–Buret'
// culture) and the abstracts of Fu et al. 2014 and Raghavan et al. 2014 (the Mal'ta boy's mother line U; his father
// line R* is from the paper's body, from memory); Ust'-Ishim's spread of ±2,000 years is allowed for, not read.
// A fork must be older than anyone found below it. '' for the next fork: a twig from the fork itself.
const PALE='#e4dccb',ORG_ANCIENT=[
  [1,"Ust'-Ishim",'K2','NO',43,47,"Ust'-Ishim, western Siberia, about 45,000 years ago · father's line K2a*, a branch with no living sons known"],
  [1,'Oase 1','K2','NO',37,42,"Oase 1, Romania, 42,000 to 37,000 years ago · father's line K2a*, like Ust'-Ishim"],
  [1,"Mal'ta boy",'P1','R',24,24,"the Mal'ta boy by Lake Baikal, about 24,000 years ago · father's line R*, near R's root (Raghavan et al. 2014: basal to today's western Eurasians)"],
  [0,"Mal'ta boy",'R','',24,24,"the Mal'ta boy by Lake Baikal, about 24,000 years ago · mother's line U, which comes from R (Raghavan et al. 2014)"],
  [1,'Anzick-1','Q',null,12.84,12.99,"Anzick-1, Montana, 12,990 to 12,840 years ago · father's line Q-L54, a founding American line"],
  [0,"Ust'-Ishim",'N','R',43,47,"Ust'-Ishim, western Siberia, about 45,000 years ago · mother's line R*, one step from R's root"],
  [0,'Tianyuan','R','B',39,42,"Tianyuan, near Beijing, 42,000 to 39,000 years ago · mother's line B"],
  [0,'Anzick-1','D',null,12.84,12.99,"Anzick-1, Montana, 12,990 to 12,840 years ago · mother's line D4h3a, a founding American line"]
];
// Each range narrowed by hard facts alone: a fork is older than every fork under it, younger than the one above
// it, and older than anyone dated below it. The drawn age is the source's estimate held inside that, and never
// older than its parent's. Behar puts L3 (67,300) and L4 (79,000) both older than their parent L3'4 (64,400); here the three are pooled.
const ORG_PIN=ORG.map((T,s)=>{
  const rows=T.rows,n=rows.length,lo=ORG_RANGE[s].map(r=>r[0]),hi=ORG_RANGE[s].map(r=>r[1]),whyLo=rows.map(()=>''),whyHi=rows.map(()=>'');
  for(const [side,who,from,,a0] of ORG_ANCIENT)if(side===s){const i=rows.findIndex(m=>m[0]===from);if(a0>lo[i]){lo[i]=a0;whyLo[i]='older than '+who}}
  for(let pass=0;pass<n;pass++)for(let i=1;i<n;i++){const p=rows[i][1];
    if(lo[i]>lo[p]+1e-9){lo[p]=lo[i];whyLo[p]='older than '+rows[i][0]+' under it'}
    if(hi[p]<hi[i]-1e-9){hi[i]=hi[p];whyHi[i]='younger than '+(p?rows[p][0]:'the root')+' above it'}}
  // Where the source puts a fork older than its parent, the forks involved are pooled into one estimate, each weighted
  // by how sure its own date is (1/SD²), as an isotonic fit does; then each age is held inside what the facts allow.
  const sd=rows.map((m,i)=>s?(ORG_RANGE[1][i][1]-ORG_RANGE[1][i][0])/3.92:+String(m[4]).replace(/,/g,'')/1000||1);
  const blk=rows.map((m,i)=>i),val=i=>{const b=blk[i],mem=rows.map((m,k)=>k).filter(k=>blk[k]===b);
    return mem.reduce((t,k)=>t+rows[k][2]/sd[k]**2,0)/mem.reduce((t,k)=>t+1/sd[k]**2,0)};
  for(let pass=0;pass<n;pass++){let moved=false;
    for(let i=1;i<n;i++){const p=rows[i][1];if(blk[i]!==blk[p]&&val(i)>val(p)+1e-9){const b=blk[i];for(let k=0;k<n;k++)if(blk[k]===b)blk[k]=blk[p];moved=true}}
    if(!moved)break}
  const age=rows.map((m,i)=>Math.round(10*Math.min(hi[i],Math.max(lo[i],val(i))))/10);
  const pooled=rows.map((m,i)=>rows.map((q,k)=>k).filter(k=>k!==i&&blk[k]===blk[i]).map(k=>k?rows[k][0]:'the root'));
  return {lo,hi,age,whyLo,whyHi,pooled};
});
const ORG_NAMED=[new Set(['L3','N','M','R']),new Set(['A1','CT','DE','CF','F','K','NO','P','P1'])];
// Where each line lives today: a general reading from the population-genetics literature, not from these two tables.
const ORG_WHERE=[{
  root:'every living mother line meets in her; she was one woman among many then',
  L0:'today mostly southern and eastern Africa, deepest among the Khoe-San',L1:'today mostly central and western Africa',
  L2:'today the most common mother line in Africa, west and central above all',L3:'eastern Africa; mother of M and N, so of every mother line outside Africa',
  L4:'today eastern Africa',L5:'today rare, eastern Africa',L6:'today rare, Yemen and Ethiopia',
  N:'the western branch out of Africa: West Asia, Europe, and beyond',R:'inside N; across Eurasia',
  M:'the eastern branch out of Africa: South and East Asia; its branches include a mother line Q, in New Guinea',
  A:'East Asia, Siberia and the Americas',B:'East and Southeast Asia, the Pacific and the Americas',C:'Siberia, East Asia and the Americas',
  D:'East Asia, Siberia and the Americas',X:'West Asia and Europe, and in North America'
},{
  root:'every living father line meets in him; he was one man among many then',
  A00:'very rare; found among the Mbo of Cameroon',A1a:'rare; western Africa',A1b1:'southern and eastern Africa',
  B:'central Africa, among the forest peoples',E:'the most common father line in Africa',
  CT:'his line also holds E, back inside Africa',D:'Tibet, Japan and the Andaman Islands',
  C:'East Asia, Siberia and Australia, and in North America',G:'the Caucasus and West Asia',H:'South Asia',
  I:'Europe, the Balkans and Scandinavia above all',J:'the Middle East and the Mediterranean',L:'South Asia',
  T:'scattered: the Middle East and eastern Africa',N:'northern Eurasia, Finland to Siberia',
  O:'East and Southeast Asia; the most common father line in China',Q:'Siberia and the Americas',
  R:'Europe, South and Central Asia',S:'New Guinea and Melanesia',M:'New Guinea and Melanesia',
  K:'the great Eurasian fork',P:'grandfather of Q and R',P1:'father of Q and R',NO:'father of N and O'
}];
// Tip names that would touch a neighbour step up a row, with a faint tick down to their tip.
const ORG_TIPROW=ORG.map((T,s)=>{const tips=T.rows.map((n,i)=>i).filter(i=>T.rows[i][5]).sort((u,v)=>T.x[u]-T.x[v]);
  const lastIn=[],out=new Map(),w=i=>T.rows[i][0].length;
  for(const i of tips){let r=0;while(lastIn[r]!==undefined&&Math.abs(T.x[i]-T.x[lastIn[r]])<(w(i)+w(lastIn[r]))*.02+.02)r++;lastIn[r]=i;out.set(i,r)}
  return out});
// Tapping a dot reads its fork: what it is, when, where it came from, what it parts into, and where its lines live now.
const orgPick={at:null},orgSeen=[];
function orgAbout(s,i,pin=false){
  if(i<0)return ORG_ANCIENT[-1-i][6];
  const T=ORG[s],rows=T.rows,n=rows[i],kids=rows.map((m,k)=>m[1]===i?k:-1).filter(k=>k>=0);
  const under=j=>rows[j][5]?[j]:rows.map((m,k)=>m[1]===j?k:-1).filter(k=>k>=0).flatMap(under);
  const P=ORG_PIN[s],ageOf=j=>pin?P.age[j]:rows[j][2],[r0,r1]=ORG_RANGE[s][i];
  let when=yearsAgo(ageOf(i))+' (likely '+kyr(r0)+' to '+kyr(r1)+')';
  if(pin){const narrowed=P.lo[i]>r0+1e-9||P.hi[i]<r1-1e-9;
    when+=narrowed?' · the facts narrow it to '+kyr(P.lo[i])+' to '+kyr(P.hi[i])+': '+[P.whyLo[i],P.whyHi[i]].filter(Boolean).join(', '):' · no fact narrows it';
    if(P.pooled[i].length)when+=' · the source says '+kyr(n[2])+', out of order with '+P.pooled[i].join(' and ')+', so they are drawn together at their weighted middle'}
  const out=[(s?"father's line":"mother's line")+' · '+(i?n[0]:'the root '+(s?'father':'mother')),when];
  if(i)out.push('from '+(n[1]?rows[n[1]][0]:'the root')+', '+yearsAgo(ageOf(n[1])));
  if(n[3]!==n[0]&&i)out.push(n[3].replace(n[0]+', ',''));
  if(kids.length)out.push('parts into '+kids.map(k=>rows[k][0]).join(' and '));
  if(!n[5]){const l=under(i);out.push(l.length+' living line'+(l.length>1?'s':'')+(l.length<=8?': '+l.map(k=>rows[k][0]).join(', '):''))}
  else out.push('a living line');
  const where=ORG_WHERE[s][i?n[0]:'root'];if(where)out.push(where);
  if(i&&ORG[1-s].rows.some(m=>m[0]===n[0]))out.push('not the '+(s?"mother's":"father's")+' '+n[0]+': the two trees reuse the alphabet, and the letters say nothing of each other');
  return out.join(' · ');
}
function orgTap(ev){
  let best=null,bd=Infinity;for(const [s,i,p] of orgSeen){const q=ev.projectPoint(p),d=Math.hypot(q[0]-ev.x,q[1]-ev.y);if(d<bd){bd=d;best=[s,i]}}
  if(best&&bd<=22){orgPick.at=orgPick.at&&orgPick.at[0]===best[0]&&orgPick.at[1]===best[1]?null:best;return true}
  if(orgPick.at){orgPick.at=null;return true}
  return false;
}
function orgCurve(P,Q,n=18){const m=(P[1]+Q[1])/2,c1=[P[0],m,0],c2=[Q[0],m,0];
  return range(n+1).map(k=>{const t=k/n,u=1-t;return [0,1].map(d=>u*u*u*P[d]+3*u*u*t*c1[d]+3*u*t*t*c2[d]+t*t*t*Q[d]).concat(0)})}
// Lines below the foot of the window are cut there: the window's bottom edge is its oldest moment.
function orgLine(a,p,q,c,w){const y0=ORG_FOOT-1e-9;if(p[1]<y0&&q[1]<y0)return;
  if(p[1]<y0)p=mix(p,q,(y0-p[1])/(q[1]-p[1]));else if(q[1]<y0)q=mix(q,p,(y0-q[1])/(p[1]-q[1]));a.line(p,q,c,w)}
function orgDraw(a,pts,f,c,w){let left=f*(pts.length-1);for(let j=0;j<pts.length-1&&left>0;j++){const u=Math.min(1,left);orgLine(a,pts[j],mix(pts[j],pts[j+1],u),c,w);left-=1}}
const ORG_STEPS_100=BOTH_STEPS.filter(([s,i])=>(s?YT_IDX:MT_ROWS)[i][2]<=100);
// top: the oldest age in the window (thousands of years); steps: the splits that grow one per turn, or null for the whole tree.
// truer: straight branches, each fork its likely range; pin: also each range narrowed by hard facts, with dated people.
function organic(a,top,steps,say,truer=false,pin=false){
  const orgY=orgYAt(top),inside=age=>age<=top+1e-9,allForks=top<=150;orgSeen.length=0;
  const ageOf=(s,i)=>pin?ORG_PIN[s].age[i]:ORG[s].rows[i][2];
  orgLine(a,[-1,orgY(top),0],[-1,orgY(0),0],faint,.6);
  const step=top>150?50:25;
  for(let age=0;age<=top+1e-9;age+=step){const y=orgY(age);a.line([-1.03,y,0],[-1,y,0],faint,.6);
    const named=step===25||!age||age%(2*step)===0||age===50;
    if(named&&age<top-1e-9)a.line([-.97,y,0],[1,y,0],faint,.3);
    if(named||age>=top-1e-9)a.label([-1.15,y,0],age?(age*1000).toLocaleString('en'):'today')}
  a.label([-1,orgY(0)+.16,0],'years ago');
  const yb=ORG_FOOT-.08;a.line([-.95,yb,0],[.95,yb,0],faint,.6);
  for(const x of [-.95,-.5,0,.5,.95])a.line([x,yb,0],[x,yb+.025,0],faint,.6);
  a.label([0,yb-.07,0],'Africa');a.label([-.95,yb-.07,0],'Americas');a.label([.95,yb-.07,0],'Americas');
  a.label([-.5,yb-.07,0],"\u2190 mother's line");a.label([.5,yb-.07,0],"father's line \u2192");
  const all=steps||[],last=all.length-1,k=steps?Math.min(a.turn,last):-1;
  const grow=(s,i)=>{if(!steps)return 1;const j=all.findIndex(([u,v])=>u===s&&v===i);return j<0?1:Math.max(0,Math.min(1,a.t-j+(j?1:2)))};
  const [Fr,Mr]=[YT_IDX[0][2],MT_ROWS[0][2]];
  const g0=grow(1,0),g1=grow(0,0);
  orgLine(a,[0,orgY(ORG_TOP),0],[0,orgY(ORG_TOP-(ORG_TOP-Fr)*g0),0],faint,1.3);
  if(g1)orgLine(a,[0,orgY(Fr),0],[0,orgY(Fr-(Fr-Mr)*g1),0],faint,1.3);
  BOTH_STEPS.forEach(([s,i])=>{
    const T=ORG[s],rows=T.rows,f=grow(s,i);if(!f)return;
    const Q=[T.x[i],orgY(ageOf(s,i)),0],c=T.tint(i);
    if(i){const p=rows[i][1],P=[T.x[p],orgY(ageOf(s,p)),0],pts=truer?[P,Q]:orgCurve(P,Q);if(rows[i][5])pts.push([Q[0],orgY(0),0]);orgDraw(a,pts,f,c,T.w[i])}
    // Truer: a fork is drawn as its likely range, a short upright bar, not as a point.
    // With pin, the source's whole range stays as a faint line and the part the facts allow is the bar.
    if(truer&&f>=1){const [lo,hi]=pin?[ORG_PIN[s].lo[i],ORG_PIN[s].hi[i]]:ORG_RANGE[s][i],A=[Q[0],orgY(lo),0],B=[Q[0],orgY(hi),0];
      if(pin){const [l0,h0]=ORG_RANGE[s][i];orgLine(a,[Q[0],orgY(l0),0],[Q[0],orgY(h0),0],faint,.6)}
      orgLine(a,A,B,c,1.3);for(const E of [A,B])orgLine(a,[E[0]-.012,E[1],0],[E[0]+.012,E[1],0],c,.8);
      if(inside(ageOf(s,i)))a.line([Q[0]-.022,Q[1],0],[Q[0]+.022,Q[1],0],c,1.6)}
    if(f>=1){if(inside(ageOf(s,i))){if(!truer)a.dot(Q,i?2.4:3,c,false);orgSeen.push([s,i,Q])}
      if(rows[i][5]){a.dot([Q[0],orgY(0),0],2.2,c);orgSeen.push([s,i,[Q[0],orgY(0),0]])}}
    // Every living line carries its name above its tip; forks are named beside the fork, all of them up close.
    if(f>=1&&i){
      if(rows[i][5]){const r=ORG_TIPROW[s].get(i),y0=orgY(0),yl=y0+.05+.12*r;
        if(r)a.line([Q[0],y0+.02,0],[Q[0],yl-.035,0],faint,.4);a.label([Q[0],yl,0],rows[i][0])}
      else if(inside(rows[i][2])&&(allForks||ORG_NAMED[s].has(rows[i][0])))a.label([Q[0]+(s?.06:-.06),Q[1]+.03,0],rows[i][0]);
    }
  });
  // Where the two lines meet in time: the mother of everyone outside Africa and the father of the same.
  const L3=MT_ROWS.findIndex(n=>n[0]==='L3'),CT=YT_IDX.findIndex(n=>n[0]==='CT');
  if(grow(0,L3)>=1&&grow(1,CT)>=1){const P=[ORG[0].x[L3],orgY(ageOf(0,L3)),0],Q=[ORG[1].x[CT],orgY(ageOf(1,CT)),0];
    for(let d=0;d<24;d+=2)a.line(mix(P,Q,d/24),mix(P,Q,(d+1)/24),faint,.6);a.label([0,(P[1]+Q[1])/2+.05,0],'out of Africa')}
  // Dated people: a pale mark at their date, with its spread, on the branch their line leaves; a short twig when
  // they are younger than the next fork down, since their own line ends with them.
  if(pin)ORG_ANCIENT.forEach(([s,who,from,to,l0,h0],k)=>{const T=ORG[s],rows=T.rows,F=rows.findIndex(m=>m[0]===from),C=to?rows.findIndex(m=>m[0]===to):-1;
    if(grow(s,F)<1||(C>=0&&grow(s,C)<1))return;const mid=(l0+h0)/2,dir=s?1:-1;let at;
    if(C<0&&(to===null||rows[F][5]))at=[T.x[F],orgY(mid),0];
    else if(C<0){const PF=[T.x[F],orgY(ageOf(s,F)),0];at=[PF[0]+dir*.05,orgY(mid),0];for(let d=0;d<8;d+=2)a.line(mix(PF,at,d/8),mix(PF,at,(d+1)/8),PALE,.6)}
    else{const aF=ageOf(s,F),aC=ageOf(s,C),PF=[T.x[F],orgY(aF),0],PC=[T.x[C],orgY(aC),0];
      if(mid>=aC)at=mix(PF,PC,(aF-mid)/(aF-aC));else{at=[PC[0]+dir*.05,orgY(mid),0];for(let d=0;d<8;d+=2)a.line(mix(PC,at,d/8),mix(PC,at,(d+1)/8),PALE,.6)}}
    if(h0>l0)a.line([at[0],orgY(l0),0],[at[0],orgY(h0),0],PALE,1.1);
    a.dot(at,2.6,PALE);orgSeen.push([s,-1-k,at]);
    // The father's people are named in the margin, clear of his crowd of forks near 45,000 years.
    if(!allForks)return;
    if(s){const E=[1.06,at[1],0];for(let d=0;d<12;d+=2)a.line(mix(at,E,d/12),mix(at,E,(d+1)/12),PALE,.4);a.label([1.14,at[1],0],who)}
    else a.label([at[0]-.09,at[1]-.035,0],who)});
  if(orgPick.at){const [s,i]=orgPick.at,T=ORG[s];
    if(i<0){const seen=orgSeen.find(([u,v])=>u===s&&v===i);if(seen)a.ring(seen[2],.045,PALE,1.1);caption(a,orgAbout(s,i)+' · tap again to let go');return}
    const n=T.rows[i],pt=[T.x[i],orgY(ageOf(s,i)),0];
    a.ring(inside(ageOf(s,i))?pt:[pt[0],orgY(0),0],.05,T.tint(i),1.1);caption(a,orgAbout(s,i,pin)+' · tap again to let go');return}
  if(!steps){caption(a,say);return}
  const [s,i]=all[k],T=ORG[s],n=T.rows[i];
  a.ring([T.x[i],orgY(ageOf(s,i)),0],.035,T.tint(i),.8);
  const words=!i?(s?'the root father, inside one people':"the root mother, "+Math.round((Fr-Mr)*1000).toLocaleString('en')+" years after the root father"):n[3];
  caption(a,k+' of '+last+' · '+(s?'father':'mother')+' · '+words+' · '+yearsAgo(ageOf(s,i))+(k===last&&a.turn>=last?' · the American lines: mother A, B, C, D, X; father Q':''));
}
const organicLines=a=>organic(a,ORG_TOP,BOTH_STEPS);
const organic100=a=>organic(a,100,ORG_STEPS_100);
const organicTrue=a=>organic(a,ORG_TOP,BOTH_STEPS,'',true),organicTrue100=a=>organic(a,100,ORG_STEPS_100,'',true);
const organicPin=a=>organic(a,ORG_TOP,BOTH_STEPS,'',true,true),organicPin100=a=>organic(a,100,ORG_STEPS_100,'',true,true);
// In and out: playing, the window eases from 300,000 years to 100,000 and back. A tap holds what is shown,
// a second tap goes the other way, a third lets it play again.
const orgHold={at:null,flipped:false};
function organicZoom(a){
  const t=((a.t%12)+12)%12,ease=u=>u*u*(3-2*u);
  const play=t<3?0:t<6?ease((t-3)/3):t<9?1:1-ease((t-9)/3);
  const z=orgHold.at===null?play:orgHold.at,top=ORG_TOP-(ORG_TOP-100)*z;
  const where=z>=1?'in · the last 100,000 years':z<=0?'out · 300,000 years to today':(t>=9?'going out':'going in')+' · back to '+(Math.round(top)*1000).toLocaleString('en')+' years';
  const hint=orgHold.at===null?'tap a dot to read it, or elsewhere to hold':orgHold.flipped?'tap to play':(orgHold.at?'tap to go out':'tap to go in');
  organic(a,top,null,where+' · '+hint);
}
function organicZoomTap(ev){
  if(orgTap(ev))return true;
  if(orgHold.at===null){const t=((ev.turn+(ev.phase||0))%12+12)%12;orgHold.at=t>=4.5&&t<10.5?1:0;orgHold.flipped=false}
  else if(!orgHold.flipped){orgHold.at=1-orgHold.at;orgHold.flipped=true}
  else{orgHold.at=null;orgHold.flipped=false}
  return true;
}
// The braided stem: an alt of the one tree, with the trunk opened up. Ragsdale et al. 2023 (Nature 617:755,
// "A weakly structured stem for human origins in Africa"), Table 1, merger model (their best fit, LL −101,600):
// stems 1 and 2 part 1,692,000 years ago and trade a few people each generation (m = 1.26 × 10⁻⁴) for 1,213,000
// years; stem 1 breaks into 1S and 1E 479,000 years ago (95%: 276,000 to 478,000), and the three keep apart until
// stem 2 and 1S make the Nama's forebears 119,000 years ago (101,000 to 125,000), and stem 2 and 1E, about half
// each, the forebears of western and eastern Africans 98,000 years ago. The Neanderthal split (550,000), the
// west–east split (60,000), out of Africa (50,000) and 1.5% Neanderthal at 45,000 are dates the model held fixed;
// stem 2's last pulse, 19% into the Mende, is 25,000 years ago. Read December 14, 2026 from the paper's full text
// on Europe PMC (PMC10208968). The Neanderthals' end near 40,000 years ago is from memory, not from the paper.
// Time runs up to today on a square-root scale, so the last 100,000 years have room. The two strands wind about
// each other only while they trade people; the winding stands for that, and its turns count nothing.
// The rungs are not dates either: each is a reminder that people crossed, a few every generation, all along.
const BR_TOP=1800,brY=age=>.72-1.36*Math.sqrt(Math.max(0,age)/BR_TOP),S2_BLUE='#9fc0ea';
const BR_PART=1692,BR_BREAK=479,brEase=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u)};
const BR_POST={s2:[0,-.28],s1s:[-.48,.1],s1e:[.42,.08],nean:[.88,-.38],west:[0,.46],ooa:[.82,.38]};
const brAt=([x,z],age)=>[x,brY(age),z];
function brHel(k,age,part=BR_PART,end=BR_BREAK){const u=(part-age)/(part-end),f=TAU*1.25*u+k*Math.PI,r=.2*brEase((part-age)/120);
  return [r*Math.cos(f),brY(age),r*Math.sin(f)]}
// From a strand's place on the winding at the break to its own post, eased over the next 80,000 years.
const brOff=(k,post,part=BR_PART,end=BR_BREAK,span=80)=>age=>{const H=brHel(k,end,part,end),u=brEase((end-age)/span);return [H[0]+(post[0]-H[0])*u,brY(age),H[2]+(post[1]-H[2])*u]};
const brMove=(from,to,a0,span)=>age=>{const u=brEase((a0-age)/span);return [from[0]+(to[0]-from[0])*u,brY(age),from[1]+(to[1]-from[1])*u]};
const brPts=(f,a0,a1,n=40)=>range(n+1).map(k=>f(a0+(a1-a0)*k/n));
function brDraw(a,pts,f,c,w){let left=f*(pts.length-1);for(let j=0;j<pts.length-1&&left>0;j++){const u=Math.min(1,left);a.line(pts[j],mix(pts[j],pts[j+1],u),c,w);left-=1}}
function brDash(a,p,q,c,w,n=10){for(let d=0;d<2*n;d+=2)a.line(mix(p,q,d/(2*n)),mix(p,q,(d+1)/(2*n)),c,w)}
const BR_STEPS=[
  'one people, 1,800,000 years ago',
  'stem 1 and stem 2 part · 1,692,000 years ago',
  'they keep trading people: about one in 8,000 of each generation comes from the other stem, for 1.2 million years',
  'the Neanderthal line leaves stem 1 · 550,000 years ago, a date the model takes as given',
  'stem 1 breaks into 1S and 1E · 479,000 years ago (likely 276,000 to 478,000) · the trading stops, and three strands keep apart',
  "the root father of every living father's line lives about now · "+kyr(YT_IDX[0][2])+" years ago · on one of the strands; the trees alone cannot say which",
  "the root mother of every living mother's line · "+kyr(MT_ROWS[0][2])+' years ago · also on one of them',
  "stem 2 and stem 1S merge into the Nama's forebears · 119,000 years ago (101,000 to 125,000) · the paper gives the shares both ways: 70% from stem 2 in its results, 70% from 1S in its discussion",
  'stem 2 and stem 1E merge, about half each · 98,000 years ago · the forebears of western and eastern Africans, and of everyone outside Africa',
  'western and eastern Africans part · 60,000 years ago, held fixed in the model',
  'out of Africa · 50,000 years ago, held fixed',
  'Neanderthals give 1.5% to those outside Africa · 45,000 years ago, held fixed',
  "stem 2's last pulse: 19% of the Mende · 25,000 years ago · stem 2 has no people of its own today",
  'today: every people here is made of all the strands, and only 1% to 4% of the difference between them goes back to the stems'
];
function braidedStem(a){
  const g=j=>Math.max(0,Math.min(1,a.t-j+(j?1:2))),last=BR_STEPS.length-1,k=Math.max(0,Math.min(a.turn,last));
  // The clock: today at the top, 1,800,000 years at the foot.
  a.line([-1,brY(BR_TOP),0],[-1,brY(0),0],faint,.6);
  for(const age of [0,25,50,100,250,500,1000,1500]){const y=brY(age);a.line([-1.03,y,0],[-1,y,0],faint,.6);a.label([-1.17,y,0],age?(age*1000).toLocaleString('en'):'today')}
  a.label([-1,brY(0)+.1,0],'years ago');
  const P=BR_POST,stem1=age=>brHel(0,age),stem2=age=>brHel(1,age);
  // 0: one people.
  brDraw(a,brPts(age=>[0,brY(age),0],BR_TOP,BR_PART,6),g(0),cool,1.3);a.dot([0,brY(BR_TOP),0],2.6,cool);
  // 1: two strands, winding while they trade.
  brDraw(a,brPts(stem1,BR_PART,BR_BREAK,140),g(1),cool,1.3);brDraw(a,brPts(stem2,BR_PART,BR_BREAK,140),g(1),S2_BLUE,1.3);
  if(g(1)>=1){a.label([-.36,brY(1250),0],'stem 1');a.label([.36,brY(1250),0],'stem 2')}
  // 2: the trading: a faint rung every 100,000 years, a pale dot crossing on each, one way and back.
  const rungs=range(12).map(j=>BR_PART-100*(j+1)).filter(age=>age>BR_BREAK+20),nr=Math.floor(g(2)*rungs.length+1e-9);
  rungs.slice(0,nr).forEach((age,j)=>{const p=stem1(age),q=stem2(age);brDash(a,p,q,PALE,.5,5);a.dot(mix(p,q,(1-Math.cos(Math.PI*(a.t/2+j*.37)))/2),1.8,PALE)});
  // 3: the Neanderthal line, out of stem 1 and on to its end.
  brDraw(a,brPts(age=>{const H=stem1(550),u=brEase((550-age)/90);return [H[0]+(P.nean[0]-H[0])*u,brY(age),H[2]+(P.nean[1]-H[2])*u]},550,40,60),g(3),faint,1);
  if(g(3)>=1){a.label([P.nean[0]+.02,brY(300),P.nean[1]],'Neanderthals');a.ring(brAt(P.nean,40),.025,faint,.8)}
  // 4: three strands, apart.
  brDraw(a,brPts(brOff(0,P.s1s),BR_BREAK,119,60),g(4),cool,1.2);brDraw(a,brPts(brOff(0,P.s1e),BR_BREAK,98,60),g(4),cool,1.2);
  brDraw(a,brPts(brOff(1,P.s2),BR_BREAK,25,70),g(4),S2_BLUE,1.2);
  if(g(4)>=1){a.label(brAt(P.s1s,330).map((v,d)=>d?v:v-.1),'1S');a.label(brAt(P.s1e,330).map((v,d)=>d?v:v+.1),'1E');a.label(brAt(P.s2,330).map((v,d)=>d?v:v+.13),'stem 2')}
  // 5, 6: the two roots, each a pale ring around the three strands: one of them was there, which one is not known.
  [[5,YT_IDX[0][2],'root father'],[6,MT_ROWS[0][2],'root mother']].forEach(([j,age,who])=>{const f=g(j);if(!f)return;const y=brY(age),R=.64,n=48;
    for(let s=0;s<n*f;s+=2)a.line([R*Math.cos(TAU*s/n),y,R*Math.sin(TAU*s/n)],[R*Math.cos(TAU*(s+1)/n),y,R*Math.sin(TAU*(s+1)/n)],PALE,.7);
    if(f>=1)a.label([-R-.1,y,0],who)});
  // 7: the Nama's forebears.
  if(g(7)){brDraw(a,[brAt(P.s2,119),brAt(P.s1s,119)],g(7),S2_BLUE,.9);brDraw(a,brPts(age=>brAt(P.s1s,age),119,0,8),g(7),cool,1.2)}
  // 8: the forebears of western and eastern Africans, and of all outside Africa.
  if(g(8)){brDraw(a,[brAt(P.s2,98),brAt(P.s1e,98)],g(8),S2_BLUE,.9);brDraw(a,brPts(age=>brAt(P.s1e,age),98,0,8),g(8),cool,1.2)}
  // 9: west and east part; 10: out of Africa.
  brDraw(a,brPts(brMove(P.s1e,P.west,60,8),60,0,30),g(9),cool,1.2);
  brDraw(a,brPts(brMove(P.s1e,P.ooa,50,4),50,0,30),g(10),warm,1.2);
  // 11: the Neanderthal share; 12: stem 2's last pulse, and its end.
  if(g(11))brDash(a,brAt(P.nean,45),mix(brAt(P.nean,45),brAt(P.ooa,45),g(11)),faint,.7,8);
  if(g(12)){brDash(a,brAt(P.s2,25),mix(brAt(P.s2,25),brAt(P.west,25),g(12)),S2_BLUE,.7,8);if(g(12)>=1)a.ring(brAt(P.s2,25),.025,S2_BLUE,.8)}
  // 13: today's four peoples, as the model samples them.
  if(g(13)>=1)[[P.s1s,'Nama, southern Africa',cool],[P.west,'Mende, western Africa',cool],[P.s1e,'eastern Africa',cool],[P.ooa,'outside Africa',warm]].forEach(([p,w,c])=>{
    a.dot(brAt(p,0),2.4,c);a.label([p[0],brY(0)+.06,p[1]],w)});
  caption(a,k+' of '+last+' · '+BR_STEPS[k]);
}
// The same paper's other good model, continuous migration (Table 1, LL −115,300), as an alt of the braided stem.
// Stems 1 and 2 part 1,223,000 years ago and trade m = 6.26 × 10⁻⁵ a generation for 1,089,000 years, to about
// 134,000. Then stem 1 alone parts into the Nama's forebears and everyone else's (135,000), and stem 2 never merges:
// it keeps trading with them until 5,000 years ago, with the Nama at 5.9 × 10⁻⁵, eastern Africans at 3.1 × 10⁻⁵, and
// the Mende, after west and east part at 60,000, at 1.6 × 10⁻⁴. A lineage sampled today from the Nama, Mende or
// Gumuz was in stem 2 at 135,000 years with odds of about 0.145, 0.20 and 0.13. The paper's text says only that the
// Neanderthals' split was taken as 550,000 years from a common stem; that it leaves stem 1 here is drawn as in the
// merger figure, not read for this model. Read December 14, 2026 (Europe PMC, PMC10208968).
const CM_PART=1223,CM_SPLIT=135,CM_END=134;
const CM_STEPS=[
  'one people, 1,800,000 years ago',
  'stem 1 and stem 2 part · 1,223,000 years ago, in this model',
  'they keep trading people: about one in 16,000 of each generation comes from the other stem, for 1.1 million years',
  'the Neanderthal line leaves · 550,000 years ago, a date the model takes as given',
  "the root father of every living father's line lives about now · "+kyr(YT_IDX[0][2])+" years ago · on one of the two stems; the trees alone cannot say which",
  "the root mother of every living mother's line · "+kyr(MT_ROWS[0][2])+' years ago · also on one of them',
  "stem 1 parts into the Nama's forebears and everyone else's · 135,000 years ago · stem 2 never merges: it stays apart and keeps trading with both, about one in 17,000 a generation with the Nama's and one in 32,000 with the others'",
  'western and eastern Africans part · 60,000 years ago, held fixed · stem 2 now trades most with the west: about one in 6,000 of each Mende generation',
  'out of Africa · 50,000 years ago, held fixed',
  'Neanderthals give 1.5% to those outside Africa · 45,000 years ago, held fixed',
  "stem 2's trading ends · 5,000 years ago · stem 2 has no people of its own today",
  'today: a line sampled from the Nama, the Mende or the Gumuz was in stem 2 135,000 years ago with odds of about 1 in 7, 1 in 5 and 1 in 8'
];
function continuousStem(a){
  const g=j=>Math.max(0,Math.min(1,a.t-j+(j?1:2))),last=CM_STEPS.length-1,k=Math.max(0,Math.min(a.turn,last));
  a.line([-1,brY(BR_TOP),0],[-1,brY(0),0],faint,.6);
  for(const age of [0,25,50,100,250,500,1000,1500]){const y=brY(age);a.line([-1.03,y,0],[-1,y,0],faint,.6);a.label([-1.17,y,0],age?(age*1000).toLocaleString('en'):'today')}
  a.label([-1,brY(0)+.1,0],'years ago');
  const P=BR_POST,hel=k2=>age=>brHel(k2,age,CM_PART,CM_SPLIT),off=(k2,post)=>brOff(k2,post,CM_PART,CM_SPLIT,30);
  // A rung with a pale dot crossing it, one way and back: people trading between two strands.
  const rung=(p,q,j,c=PALE)=>{brDash(a,p,q,c,.5,5);a.dot(mix(p,q,(1-Math.cos(Math.PI*(a.t/2+j*.37)))/2),1.8,c)};
  // 0: one people; 1: two stems, winding while they trade.
  brDraw(a,brPts(age=>[0,brY(age),0],BR_TOP,CM_PART,8),g(0),cool,1.3);a.dot([0,brY(BR_TOP),0],2.6,cool);
  brDraw(a,brPts(hel(0),CM_PART,CM_SPLIT,140),g(1),cool,1.3);brDraw(a,brPts(hel(1),CM_PART,CM_SPLIT,140),g(1),S2_BLUE,1.3);
  if(g(1)>=1){a.label([-.36,brY(900),0],'stem 1');a.label([.36,brY(900),0],'stem 2')}
  // 2: the trading, a rung every 100,000 years.
  const rungs=range(12).map(j=>CM_PART-100*(j+1)).filter(age=>age>CM_SPLIT+20),nr=Math.floor(g(2)*rungs.length+1e-9);
  rungs.slice(0,nr).forEach((age,j)=>rung(hel(0)(age),hel(1)(age),j));
  // 3: the Neanderthal line.
  brDraw(a,brPts(age=>{const H=hel(0)(550),u=brEase((550-age)/90);return [H[0]+(P.nean[0]-H[0])*u,brY(age),H[2]+(P.nean[1]-H[2])*u]},550,40,60),g(3),faint,1);
  if(g(3)>=1){a.label([P.nean[0]+.02,brY(300),P.nean[1]],'Neanderthals');a.ring(brAt(P.nean,40),.025,faint,.8)}
  // 4, 5: the two roots, each a pale ring around both stems.
  [[4,YT_IDX[0][2],'root father'],[5,MT_ROWS[0][2],'root mother']].forEach(([j,age,who])=>{const f=g(j);if(!f)return;const y=brY(age),R=.64,n=48;
    for(let s=0;s<n*f;s+=2)a.line([R*Math.cos(TAU*s/n),y,R*Math.sin(TAU*s/n)],[R*Math.cos(TAU*(s+1)/n),y,R*Math.sin(TAU*(s+1)/n)],PALE,.7);
    if(f>=1)a.label([-R-.1,y,0],who)});
  // 6: stem 1 parts; stem 2 goes on apart, trading with both.
  brDraw(a,brPts(off(0,P.s1s),CM_SPLIT,0,50),g(6),cool,1.2);brDraw(a,brPts(off(0,P.s1e),CM_SPLIT,0,50),g(6),cool,1.2);
  brDraw(a,brPts(off(1,P.s2),CM_SPLIT,5,50),g(6),S2_BLUE,1.2);
  if(g(6)>=1){a.label([P.s2[0]+.15,brY(90),P.s2[1]],'stem 2');
    [100,70,40,18,8].forEach((age,j)=>rung(brAt(P.s2,age),brAt(P.s1s,age),j));
    [95,75].forEach((age,j)=>rung(brAt(P.s2,age),brAt(P.s1e,age),j+5))}
  // 7: west and east part; stem 2 trades most with the west.
  brDraw(a,brPts(brMove(P.s1e,P.west,60,8),60,0,30),g(7),cool,1.2);
  if(g(7)>=1){[50,38,28,20,13,8].forEach((age,j)=>rung(brAt(P.s2,age),brAt(P.west,age),j+7));[35,12].forEach((age,j)=>rung(brAt(P.s2,age),brAt(P.s1e,age),j+13))}
  // 8: out of Africa; 9: the Neanderthal share; 10: stem 2's end.
  brDraw(a,brPts(brMove(P.s1e,P.ooa,50,4),50,0,30),g(8),warm,1.2);
  if(g(9))brDash(a,brAt(P.nean,45),mix(brAt(P.nean,45),brAt(P.ooa,45),g(9)),faint,.7,8);
  if(g(10)>=1)a.ring(brAt(P.s2,5),.025,S2_BLUE,.8);
  // 11: today's four peoples.
  if(g(11)>=1)[[P.s1s,'Nama, southern Africa',cool],[P.west,'Mende, western Africa',cool],[P.s1e,'eastern Africa',cool],[P.ooa,'outside Africa',warm]].forEach(([p,w,c])=>{
    a.dot(brAt(p,0),2.4,c);a.label([p[0],brY(0)+.06,p[1]],w)});
  caption(a,k+' of '+last+' · '+CM_STEPS[k]);
}
// The migration on the globe: an alt of the braided stem, its strands set down on the Earth. One dated site per
// turn, oldest first, each joined to the nearest site already lit. The join is a drawing rule, not a route: no one
// knows the paths walked. Places and dates read December 15, 2026 from each site's Wikipedia page (coordinates
// from the page; Herto at the Middle Awash's, Tianyuan at Beijing's, Zlatý kůň at the Koněprusy Caves', White
// Sands at the park's, Lake Mungo at the lake's). The three stems' places are the paper's tentative reading
// (Ragsdale et al. 2023: 1S south, 1E east, stem 2 west or central); where the circles sit is mine.
// [name, lat, lon, age (thousands of years) the turn uses, words, region: 0 Africa, 1 out of Africa, 2 the Americas]
const GLOBE_SITES=[
  ['Jebel Irhoud',31.855,-8.8725,315,'Jebel Irhoud, Morocco · about 315,000 years ago (burnt flints and fossils, 315 ± 34 thousand) · the oldest Homo sapiens known',0],
  ['Florisbad',-28.767,26.067,259,'Florisbad, South Africa · 259,000 ± 35,000 years ago (a tooth, by electron spin resonance) · early Homo sapiens or late heidelbergensis',0],
  ['Omo Kibish',4.800,35.967,233,'Omo Kibish, Ethiopia · about 233,000 years ago (Omo I, under a dated ash) · the oldest in eastern Africa',0],
  ['Misliya',32.741,34.972,185,'Misliya Cave, Mount Carmel · about 185,000 years ago · among the oldest Homo sapiens outside Africa; an early wave',1],
  ['Herto',10.283,40.5,157,'Herto, Middle Awash, Ethiopia · 160,000 to 154,000 years ago · at least twelve people',0],
  ['Skhul and Qafzeh',32.688,35.318,90,'Skhul and Qafzeh, Israel · about 100,000 to 80,000 years ago · another early wave out of Africa',1],
  ['Blombos',-34.414,21.223,85,'Blombos Cave, southern Cape · 100,000 to 70,000 years ago · engraved ochre and shell beads',0],
  ['Madjedbebe',-12.5,132.883,65,'Madjedbebe, Arnhem Land · perhaps 65,000 ± 6,000 years ago, at least 50,000 (the older date is questioned) · Australia',1],
  ['Bacho Kiro',42.947,25.430,46,'Bacho Kiro Cave, Bulgaria · about 46,000 years ago · among the first modern humans in Europe',1],
  ["Ust'-Ishim",57.744,71.2,45,"Ust'-Ishim, western Siberia · about 45,000 years ago · a whole genome; father's line K2a*, mother's R*",1],
  ['Zlatý kůň',49.916,14.069,45,'Zlatý kůň, Czech Republic · about 45,000 years ago · a woman of the first European modern humans',1],
  ['Tianyuan',39.907,116.398,40.5,"Tianyuan Cave, near Beijing · 42,000 to 39,000 years ago · mother's line B",1],
  ['Lake Mungo',-33.75,143.083,40,'Lake Mungo, New South Wales · about 40,000 years ago · Mungo Man, the oldest Homo sapiens remains in Australia',1],
  ['Oase',45.017,21.833,39.5,"Peștera cu Oase, Romania · 42,000 to 37,000 years ago · Oase 1, father's line K2a*",1],
  ['Yana',70.724,135.430,32,'Yana Rhinoceros Horn Site, Arctic Siberia · about 32,000 years ago · the far west of Beringia',1],
  ["Mal'ta",52.850,103.517,24,"Mal'ta, by Lake Baikal · about 24,000 years ago · the boy whose people gave ancestry to the first Americans",1],
  ['White Sands',32.779,-106.172,22,'White Sands, New Mexico · footprints 23,000 to 21,000 years ago (seeds in the layers; questioned, then backed by pollen and quartz dates)',2],
  ['Monte Verde',-41.505,-73.204,14.5,'Monte Verde, southern Chile · about 14,500 years ago · before Clovis',2],
  ['Anzick',45.985,-110.652,12.9,"Anzick, Montana · 12,990 to 12,840 years ago · a Clovis child; father's line Q, mother's D",2]
];
// Special turns slot in by age: the stems' places, and the line trees' out of Africa.
const GLOBE_STEMS=[['1S',-27,24],['1E',6,37],['stem 2',6,2]];
const GLOBE_TURNS=(()=>{const t=GLOBE_SITES.map((s,i)=>({site:i,age:s[3]}));
  t.push({stems:true,age:200},{ooa:true,age:68});return t.sort((u,v)=>v.age-u.age)})();
const GLOBE_R=.72;
const gUnit=(lat,lon)=>{const p=lat*Math.PI/180,l=lon*Math.PI/180;return [Math.cos(p)*Math.sin(l),Math.sin(p),Math.cos(p)*Math.cos(l)]};
const gRot=(v,yaw)=>{const c=Math.cos(yaw),s=Math.sin(yaw);return [c*v[0]-s*v[2],v[1],s*v[0]+c*v[2]]};
const gAt=(lat,lon,yaw,r=GLOBE_R)=>gRot(gUnit(lat,lon),yaw).map(v=>v*r);
const gDist=(a,b)=>{const u=gUnit(a[1],a[2]),v=gUnit(b[1],b[2]);return Math.acos(Math.max(-1,Math.min(1,u[0]*v[0]+u[1]*v[1]+u[2]*v[2])))};
// Each site joins the nearest site lit before it.
const GLOBE_FROM=GLOBE_SITES.map((s,i)=>{let best=-1,bd=Infinity;for(let j=0;j<GLOBE_SITES.length;j++){const o=GLOBE_SITES[j];
  if(o[3]>s[3]||(o[3]===s[3]&&j<i)){const d=gDist(s,o);if(d<bd&&j!==i){bd=d;best=j}}}return best});
function gArc(a,i,j,yaw,f,c){const u=gUnit(GLOBE_SITES[i][1],GLOBE_SITES[i][2]),v=gUnit(GLOBE_SITES[j][1],GLOBE_SITES[j][2]);
  const om=Math.acos(Math.max(-1,Math.min(1,u[0]*v[0]+u[1]*v[1]+u[2]*v[2]))),n=Math.max(6,Math.ceil(om*30)),lift=.1*Math.min(1,om/.8);
  const pt=t=>{const s=Math.sin(om)||1,w=om?[Math.sin((1-t)*om)/s,Math.sin(t*om)/s]:[1-t,t];
    return gRot(u.map((x,d)=>w[0]*x+w[1]*v[d]),yaw).map(x=>x*GLOBE_R*(1+lift*Math.sin(Math.PI*t)))};
  const pts=range(n+1).map(k=>pt(k/n));let left=f*n;for(let s=0;s<n&&left>0;s++){const u=Math.min(1,left);const q=mix(pts[s],pts[s+1],u);a.line(pts[s],q,c,pts[s][2]+q[2]>0?1.1:.45);left-=1}}
function migrationGlobe(a,ice=false){
  const T=GLOBE_TURNS,last=T.length,k=Math.max(0,Math.min(a.turn,last));
  const g=j=>Math.max(0,Math.min(1,a.t-j+(j?1:2)));
  // The globe turns to face each new place, the short way round.
  const lonOf=j=>{if(j>=T.length)return 60;const s=T[j];return s.site!==undefined?GLOBE_SITES[s.site][2]:25};
  let yaw=lonOf(0)*Math.PI/180;
  for(let j=1;j<=Math.min(last,Math.floor(a.t)+1);j++){let d=lonOf(j)*Math.PI/180-yaw;d=((d+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;yaw+=d*brEase(a.t-j+1)}
  // 0: the globe draws itself in: the equator and meridians, then the land.
  const f0=g(0),n=72,side=(p,q,w)=>p[2]+q[2]>0?w:w*.3,ln=(p,q,c,w)=>a.line(p,q,c,side(p,q,w));
  for(const lat of [-60,-30,0,30,60]){const m=Math.round(n*f0);for(let s=0;s<m;s++)ln(gAt(lat,s*5,yaw),gAt(lat,(s+1)*5,yaw),faint,lat?.25:.45)}
  for(let lon=0;lon<360;lon+=30){const m=Math.round(36*f0);for(let s=0;s<m;s++)ln(gAt(-90+s*5,lon,yaw),gAt(-90+(s+1)*5,lon,yaw),faint,.25)}
  // With ice: the Ice Age coast in pale, today's beneath it, thinner.
  LAND.forEach(r=>{const m=Math.floor(f0*(r.length/2-1));for(let s=0;s<m;s++)ln(gAt(r[2*s+1],r[2*s],yaw),gAt(r[2*s+3],r[2*s+2],yaw),faint,ice?.3:.6)});
  if(ice)LAND_LGM.forEach(r=>{const m=Math.floor(f0*(r.length/2-1));for(let s=0;s<m;s++)ln(gAt(r[2*s+1],r[2*s],yaw),gAt(r[2*s+3],r[2*s+2],yaw),PALE,.6)});
  const tint=i=>[cool,warm,green][GLOBE_SITES[i][5]];
  let say='';
  T.forEach((st,j)=>{const f=j?g(j):g(0);if(!f)return;
    if(st.stems){GLOBE_STEMS.forEach(([w,la,lo])=>{const c=w==='stem 2'?S2_BLUE:cool,m=Math.round(36*f);
        for(let s=0;s<m;s+=2){const A=s*10*Math.PI/180,B=(s+1)*10*Math.PI/180;a.line(gAt(la+9*Math.sin(A),lo+9*Math.cos(A)/Math.cos(la*Math.PI/180),yaw,GLOBE_R*1.003),gAt(la+9*Math.sin(B),lo+9*Math.cos(B)/Math.cos(la*Math.PI/180),yaw,GLOBE_R*1.003),c,.7)}
        if(f>=1)a.label(gAt(la,lo,yaw,GLOBE_R*1.12),w)});
      if(j===k)say="in the merger model three strands live apart from 479,000 to 119,000 years ago · the paper tentatively puts 1S in the south, 1E in the east and stem 2 in the west or centre; the circles are placed by me";return}
    if(st.ooa){const P=gAt(9,39,yaw,GLOBE_R*1.003);if(f>=1){a.ring(P,.05,warm,.9);a.label(gAt(9,39,yaw,GLOBE_R*1.14),'out of Africa')}
      if(j===k)say="the line trees' out of Africa: the mother of everyone outside Africa (L3, 67,300) and the father (CT, 68,500) both lived in Africa · where in Africa is not known; the ring is placed by me";return}
    const i=st.site,s=GLOBE_SITES[i],P=gAt(s[1],s[2],yaw,GLOBE_R*1.003);
    if(GLOBE_FROM[i]>=0)gArc(a,GLOBE_FROM[i],i,yaw,f,tint(i));
    if(f>=1)a.dot(P,i===T[Math.min(k,last-1)].site?3.2:2.4,tint(i));
    if(j===k){if(f>=1)a.label(gAt(s[1],s[2],yaw,GLOBE_R*1.13),s[0]);say=s[4]+(GLOBE_FROM[i]>=0?' · joined to '+GLOBE_SITES[GLOBE_FROM[i]][0]+', the nearest place lit before it':'')}
  });
  if(k>=last){GLOBE_SITES.forEach((s,i)=>{const P=gAt(s[1],s[2],yaw,GLOBE_R*1.1);if(P[2]>.15)a.label(P,s[0])});
    say=(ice?'all of them, on the coast of 21,000 years ago · ':'today · ')+GLOBE_SITES.length+' dated places, each joined to the nearest one lit before it · the joins are a drawing rule, not the paths walked · names shown on the near side'}
  caption(a,Math.min(k,last)+' of '+last+' · '+say);
}
// The two globes combined: this figure's dated places on the Axis Mundi globe's layers, each one a switch in the
// row at the top. The places, their dates and the join rule are this figure's; the coasts of each epoch, the ice,
// the corridors, the wind and the currents are that globe's (see earth-epochs.js). The coast and ice follow the
// clock: each turn shows the epoch nearest the place's date, and where they change the old lines draw out as the
// new draw in. The globe turns itself here (objectOrbit), so the row of switches stays still while you drag it.
const GL_LAYERS=[['places',1],['coast then',1],['coast now',0],['ice',1],['routes',0],['wind',0],['currents',0]];
// The counting alt adds people: the record's headcounts from 1820 on, after the dated places. Maddison Project
// 2023 (world, from the atlas's import of mpd2023_web.xlsx, 'Regional data', marked unverified there) for 1820 and
// 1900; UN World Population Prospects 2024 (WPP2024_TotalPopulationBySex, World, the atlas's raw copy) for 1950,
// 2000 and 2023, its last estimate, and its medium projection for 2037, the first year it passes nine billion.
// Before 1820 nothing here counts heads.
const GL_LAYERS_COUNT=[['people',1],...GL_LAYERS];
const GLOBE_COUNTS=[[1820,1042017e3,'Maddison Project 2023'],[1900,1546571e3,'Maddison Project 2023'],[1950,2493092848,'UN World Population Prospects 2024'],
  [2000,6171702993,'UN World Population Prospects 2024'],[2023,8091734930,'UN World Population Prospects 2024, its last estimate'],[2037,9005152624,"UN World Population Prospects 2024, its medium projection: not counted yet",true]];
const GLOBE_COUNT_TURNS=[...GLOBE_TURNS,...GLOBE_COUNTS.map(([year,pop,src,proj])=>({count:true,year,pop,src,proj,age:(2026-year)/1000}))];
const glOn=Object.fromEntries(GL_LAYERS_COUNT.map(([k,v])=>[k,!!v]));
let glPeople=null,glToday=null;
let glEpochs=null,glLoading=false;
const glEpochAt=age=>{if(!glEpochs)return null;let b=glEpochs[0];for(const e of glEpochs)if(Math.abs(e.ka-age)<Math.abs(b.ka-age))b=e;return b};
const glChip=(i,n=GL_LAYERS.length)=>[-.96+i*1.92/(n-1),.98,0];
function globeLayers(a,count=false){
  if(!glEpochs&&!glLoading){glLoading=true;import('./earth-epochs.js').then(m=>{glEpochs=m.EPOCHS;glPeople=m.PEOPLE;glToday=m.PEOPLE_TODAY})}
  const LAY=count?GL_LAYERS_COUNT:GL_LAYERS,T=count?GLOBE_COUNT_TURNS:GLOBE_TURNS,last=T.length,k=Math.max(0,Math.min(a.turn,last)),R=GLOBE_R;
  const g=j=>Math.max(0,Math.min(1,a.t-j+(j?1:2)));
  const lonOf=j=>{if(j>=T.length)return 60;const s=T[j];return s.site!==undefined?GLOBE_SITES[s.site][2]:s.count?80:25};
  let yaw=lonOf(0)*Math.PI/180;
  for(let j=1;j<=Math.min(last,Math.floor(a.t)+1);j++){let d=lonOf(j)*Math.PI/180-yaw;d=((d+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;yaw+=d*brEase(a.t-j+1)}
  // The figure's own turn, then the reader's drag, as the stage itself would apply it.
  const oy=a.orbitYaw,op=a.orbitPitch,cy=Math.cos(oy),sy=Math.sin(oy),cp=Math.cos(op),sp=Math.sin(op);
  const at=(lat,lon,r=R)=>{const [x,y,z]=gRot(gUnit(lat,lon),yaw).map(v=>v*r),v=sy*x+cy*z;return [cy*x-sy*z,cp*y-sp*v,cp*v+sp*y]};
  const ln=(p,q,c,w)=>a.line(p,q,c,p[2]+q[2]>0?w:w*.3);
  const ringDraw=(rs,f,c,w,r=R)=>rs.forEach(rr=>{const m=Math.floor(f*(rr.length/2-1));for(let s=0;s<m;s++)ln(at(rr[2*s+1],rr[2*s],r),at(rr[2*s+3],rr[2*s+2],r),c,w)});
  // 0: the globe draws itself in.
  const f0=g(0);
  for(const lat of [-60,-30,0,30,60]){const m=Math.round(72*f0);for(let s=0;s<m;s++)ln(at(lat,s*5),at(lat,(s+1)*5),faint,lat?.25:.45)}
  for(let lon=0;lon<360;lon+=30){const m=Math.round(36*f0);for(let s=0;s<m;s++)ln(at(-90+s*5,lon),at(-90+(s+1)*5,lon),faint,.25)}
  if(glOn['coast now']||!glEpochs)ringDraw(LAND,f0,faint,glOn['coast then']&&glEpochs?.3:.6);
  // The epoch layers follow the clock: the epoch of the place now lighting, the previous one drawing out.
  const ageOf=j=>j>=T.length?0:T[j].age;
  const eNow=glEpochAt(ageOf(k)),ePrev=k?glEpochAt(ageOf(k-1)):eNow,fk=k?g(k):1;
  const layer=(e,f)=>{if(!e||f<=0)return;
    // Its 2020 coast breaks up when thinned; today's is Natural Earth's, as in the first globe.
    if(glOn['coast then'])ringDraw(e.ka?e.coasts:LAND,f*f0,PALE,.6);
    if(glOn['ice'])ringDraw(e.ice,f*f0,'#8fc1f0',.6,R*1.004);
    if(glOn['routes'])e.routes.forEach(rt=>{const p=rt.pts,n=p.length/2-1,m=Math.floor(f*n*2);for(let s=0;s<m;s+=2){const i=s>>1;if(i>=n)break;const A=at(p[2*i+1],p[2*i],R*1.01),B=at(p[2*i+3],p[2*i+2],R*1.01);ln(A,mix(A,B,.6),rt.mode==='sea'?cool:warm,.7)}});
    const arrows=(list,scale,c)=>{const n=list.length/4,m=Math.floor(f*n);for(let i=0;i<m;i++){const lo=list[4*i],la=list[4*i+1],u=list[4*i+2],v=list[4*i+3];if(!u&&!v)continue;
      const A=at(la,lo,R*1.006),B=at(la+v*scale,lo+u*scale/Math.max(.2,Math.cos(la*Math.PI/180)),R*1.006);ln(A,B,c,.5);a.dot(B,.8,c)}};
    if(glOn['wind'])arrows(e.wind,.09,'#b9c6d6');
    if(glOn['currents'])arrows(e.cur,.05,'#5fb3a8');
    if(count&&glOn.people&&glPeople&&!T[Math.min(k,last-1)].count){const p=glPeople[e.id]||[],m=Math.floor(f*p.length/2);for(let i=0;i<m;i++)a.dot(at(p[2*i+1],p[2*i],R*1.004),1.3,'#f0c27a',false)}};
  if(ePrev!==eNow){layer(ePrev,1-fk);layer(eNow,fk)}else layer(eNow,1);
  // The places: as in the first globe.
  const tint=i=>[cool,warm,green][GLOBE_SITES[i][5]];let say='';
  if(glOn.places)T.forEach((st,j)=>{const f=j?g(j):g(0);if(!f)return;
    if(st.stems){GLOBE_STEMS.forEach(([w,la,lo])=>{const c=w==='stem 2'?S2_BLUE:cool,m=Math.round(36*f),cl=Math.cos(la*Math.PI/180);
        for(let s=0;s<m;s+=2){const A=s*10*Math.PI/180,B=(s+1)*10*Math.PI/180;ln(at(la+9*Math.sin(A),lo+9*Math.cos(A)/cl,R*1.003),at(la+9*Math.sin(B),lo+9*Math.cos(B)/cl,R*1.003),c,.7)}
        if(f>=1)a.label(at(la,lo,R*1.12),w)});return}
    if(st.ooa){if(f>=1){a.ring(at(9,39,R*1.003),.05,warm,.9);a.label(at(9,39,R*1.14),'out of Africa')}return}
    if(st.count)return;
    const i=st.site,s=GLOBE_SITES[i],P=at(s[1],s[2],R*1.003),fr=GLOBE_FROM[i];
    if(fr>=0){const u=gUnit(GLOBE_SITES[fr][1],GLOBE_SITES[fr][2]),v=gUnit(s[1],s[2]),om=Math.acos(Math.max(-1,Math.min(1,u[0]*v[0]+u[1]*v[1]+u[2]*v[2]))),n=Math.max(6,Math.ceil(om*30)),lift=.1*Math.min(1,om/.8);
      const pt=t=>{const so=Math.sin(om)||1,w=[Math.sin((1-t)*om)/so,Math.sin(t*om)/so],q=u.map((x,d)=>w[0]*x+w[1]*v[d]),la=Math.asin(Math.max(-1,Math.min(1,q[1])))*180/Math.PI,lo=Math.atan2(q[0],q[2])*180/Math.PI;return at(la,lo,R*(1+lift*Math.sin(Math.PI*t)))};
      let left=f*n;for(let s2=0;s2<n&&left>0;s2++){const A=pt(s2/n),B=mix(A,pt((s2+1)/n),Math.min(1,left));ln(A,B,tint(i),1.1);left-=1}}
    if(f>=1)a.dot(P,j===k?3.2:2.4,tint(i));
    if(j===k&&f>=1)a.label(at(s[1],s[2],R*1.13),s[0])});
  // The counted years: one dot for ten million people, lit where people live today, growing from one count to the next.
  if(count&&glOn.people&&glToday){let lit=0;T.forEach((s,j)=>{if(!s.count)return;const f=g(j);if(f<=0)return;const prev=T[j-1]&&T[j-1].count?Math.round(T[j-1].pop/1e7):0;lit=Math.max(lit,prev+(Math.round(s.pop/1e7)-prev)*f)});
    for(let i=0;i<Math.floor(lit)&&2*i<glToday.length;i++)a.dot(at(glToday[2*i+1],glToday[2*i],R*1.004),1.5,'#f0c27a')}
  const st=T[Math.min(k,last-1)];
  if(count&&k>=last)say='one to nine billion · from the first dot, at Jebel Irhoud about 315,000 years ago, to nine billion projected for 2037 · heads are counted only from 1820';
  else if(st.count)say=st.year+' · '+(st.proj?'about ':'')+Math.round(st.pop).toLocaleString('en')+' people ('+st.src+') · one dot for ten million, lit where people live today';
  else if(k>=last){if(glOn.places)GLOBE_SITES.forEach(s=>{const P=at(s[1],s[2],R*1.1);if(P[2]>.15)a.label(P,s[0])});say='today · '+GLOBE_SITES.length+' dated places, each joined to the nearest one lit before it, not the paths walked'}
  else if(st.stems)say='the merger model\'s three strands, as the paper tentatively places them; the circles are mine';
  else if(st.ooa)say="the line trees' out of Africa: L3 (67,300) and CT (68,500), both in Africa; the ring is mine";
  else say=GLOBE_SITES[st.site][4]+(count&&glOn.people?(k===0?' · people: the first dot':' · people: not counted; the open dots are where the Axis Mundi model puts them'):'');
  const e=eNow;const lay=e&&(glOn['coast then']||glOn.ice||glOn.routes||glOn.wind||glOn.currents)?' · layers of '+(e.ka?(e.ka*1000).toLocaleString('en')+' years ago':'today')+(glOn['coast then']?', sea '+(e.sl>0?'+':'')+e.sl+' m':'')+(ageOf(k)>e.ka+20?' (the oldest it draws)':''):!glEpochs?' · loading the layers':'';
  // The switches: a filled dot is on, an open one off; tap one to change it.
  LAY.forEach(([name],i)=>{const C=glChip(i,LAY.length);a.dot([C[0],C[1]-.06,0],2.6,glOn[name]?PALE:faint,glOn[name]);a.label(C,name)});
  caption(a,Math.min(k,last)+' of '+last+' · '+say+lay);
}
const globeLayersTapFor=LAY=>ev=>{let best=-1,bd=Infinity;LAY.forEach((l,i)=>{const C=glChip(i,LAY.length);for(const P of [C,[C[0],C[1]-.06,0]]){const q=ev.projectPoint(P),d=Math.hypot(q[0]-ev.x,q[1]-ev.y);if(d<bd){bd=d;best=i}}});
  if(best>=0&&bd<=28){const n=LAY[best][0];glOn[n]=!glOn[n];return true}return false};
const globeLayersTap=globeLayersTapFor(GL_LAYERS),globeCountTap=globeLayersTapFor(GL_LAYERS_COUNT);
// One to nine billion, counted by generations: the world's people from the oldest headcount anyone gives to the UN's
// nine billion, as published ranges, and between them one generation (26.9 years, Wang et al. 2023, the mean over
// the past 250,000 years) at a time, each the last times a fixed multiplier: (next ÷ last)^(1 ÷ generations
// between). The middle line is the square root of low × high. Anchors: about 200,000 years ago, a headcount of
// 100,000 to 300,000 (Wikipedia, Estimates of historical world population, citing its sources, not opened here);
// 10,000 BC to 1940, the US Census Bureau's summary of published estimates (low and high, millions); 1950 on, UN
// World Population Prospects 2024, with its medium projection for 2037. Read December 15, 2026.
// [years ago (from 2026), year or null, low, high, source: 0 Wikipedia, 1 Census Bureau summary, 2 UN WPP]
const WC_ROWS=[[200000,null,100000,300000,0],[12025,-10000,1000000,10000000,1],[10025,-8000,5000000,5000000,1],[8525,-6500,5000000,10000000,1],[7025,-5000,5000000,20000000,1],[6025,-4000,7000000,7000000,1],[5025,-3000,14000000,14000000,1],[4025,-2000,27000000,27000000,1],[3025,-1000,50000000,50000000,1],[2525,-500,100000000,100000000,1],[2425,-400,162000000,162000000,1],[2225,-200,150000000,231000000,1],[2025,1,170000000,400000000,1],[1826,200,190000000,256000000,1],[1626,400,190000000,206000000,1],[1526,500,190000000,206000000,1],[1426,600,200000000,206000000,1],[1326,700,207000000,210000000,1],[1226,800,220000000,224000000,1],[1126,900,226000000,240000000,1],[1026,1000,254000000,345000000,1],[926,1100,301000000,320000000,1],[826,1200,360000000,450000000,1],[776,1250,400000000,416000000,1],[726,1300,360000000,432000000,1],[686,1340,443000000,443000000,1],[626,1400,350000000,374000000,1],[526,1500,425000000,540000000,1],[426,1600,545000000,579000000,1],[376,1650,470000000,545000000,1],[326,1700,600000000,679000000,1],[276,1750,629000000,961000000,1],[226,1800,813000000,1125000000,1],[176,1850,1128000000,1402000000,1],[126,1900,1550000000,1762000000,1],[116,1910,1750000000,1750000000,1],[106,1920,1860000000,1860000000,1],[96,1930,2070000000,2070000000,1],[86,1940,2300000000,2300000000,1],[76,1950,2493092848,2493092848,2],[51,1975,4070735277,4070735277,2],[26,2000,6171702993,6171702993,2],[3,2023,8091734930,8091734930,2],[-11,2037,9005152624,9005152624,2]];
const WC_GEN=26.9,WC_SRC=['Wikipedia, citing its sources','US Census Bureau summary of published estimates','UN World Population Prospects 2024'];
const wcX=ya=>-1+2*(Math.log10(316000+24)-Math.log10(ya+24))/(Math.log10(316000+24)-Math.log10(13)),wcY=n=>-.62+1.3*(Math.log10(n)-3)/7;
const wcMid=r=>Math.sqrt(r[2]*r[3]);
const wcName=r=>r[1]===null?Math.round(r[0]).toLocaleString('en')+' years ago':r[1]<0?(-r[1]).toLocaleString('en')+' BC':r[1]<1000?r[1]+' CE':String(r[1]);
const wcN=n=>{const t=(v,d)=>{let s=v.toFixed(d);if(s.includes('.'))s=s.replace(/0+$/,'').replace(/\.$/,'');return s};return n>=1e9?t(n/1e9,2)+' billion':n>=1e6?t(n/1e6,n>=1e8?0:1)+' million':Math.round(n).toLocaleString('en')};
function worldCount(a){
  const R=WC_ROWS,last=R.length+1,k=Math.max(0,Math.min(a.turn,last)),g=j=>Math.max(0,Math.min(1,a.t-j+(j?1:2)));
  // Axes: the log clock across, the log count up.
  a.line([-1,-.62,0],[1,-.62,0],faint,.6);a.line([-1,-.62,0],[-1,.68,0],faint,.6);
  for(const [ya,w] of [[315000,'315,000 years ago'],[100000,'100,000'],[12026,'10,000 BC'],[2025,'1 CE'],[226,'1800'],[76,'1950'],[3,'2023']]){const x=wcX(ya);a.line([x,-.62,0],[x,-.64,0],faint,.6);a.label([x,-.7,0],w)}
  for(let e=3;e<=10;e++){const y=wcY(10**e);a.line([-1,y,0],[-1.02,y,0],faint,.6);if(e<10)a.line([-.99,y,0],[1,y,0],faint,.2);a.label([-1.12,y,0],wcN(10**e))}
  a.label([-1.06,.8,0],'people');a.label([0,-.8,0],'years, on a log clock');
  // 0: the first dot, at Jebel Irhoud, before any count.
  const x0=wcX(315000);if(g(0)){a.dot([x0,wcY(1e3),0],2.6,cool);a.label([x0+.09,wcY(1e3)+.05,0],'first dot')}
  // Then one anchor a turn, its range a short upright bar, joined to the last by its generations.
  let gens=0,say='';
  R.forEach((r,i)=>{const j=i+1,f=g(j);if(!f)return;const x=wcX(r[0]),c=r[4]===2?warm:r[4]===1?PALE:cool,proj=r[1]>2023;
    if(i){const p=R[i-1],pts=[[wcX(p[0]),wcY(wcMid(p)),0],[x,wcY(wcMid(r)),0]],lo=[[wcX(p[0]),wcY(p[2]),0],[x,wcY(r[2]),0]],hi=[[wcX(p[0]),wcY(p[3]),0],[x,wcY(r[3]),0]];
      const draw=(q,w,cc)=>a.line(q[0],mix(q[0],q[1],f),cc,w);draw(pts,1.2,proj?faint:warm);draw(lo,.5,faint);draw(hi,.5,faint)}
    if(f>=1){if(r[3]>r[2])a.line([x,wcY(r[2]),0],[x,wcY(r[3]),0],c,1.1);a.dot([x,wcY(wcMid(r)),0],j===k?2.8:1.6,c,!proj)}
    if(i&&j<=k)gens+=(R[i-1][0]-r[0])/WC_GEN;
    if(j===k){const p=i?R[i-1]:null,gg=p?(p[0]-r[0])/WC_GEN:0,lam=p?(wcMid(r)/wcMid(p))**(1/gg):1;
      say=wcName(r)+' · '+(r[3]>r[2]?wcN(r[2])+' to '+wcN(r[3]):wcN(r[2]))+' people'+(proj?' projected':'')+' ('+WC_SRC[r[4]]+')'+(p?' · from '+wcName(p)+', '+Math.round(gg).toLocaleString('en')+' generation'+(Math.round(gg)===1?'':'s')+' at ×'+lam.toFixed(lam<1.01&&lam>.99?5:3)+' each':'')}});
  // The Toba bottleneck, which some propose and others contest: marked, not used in the count.
  if(k>=2){const x=wcX(72000);for(let d=0;d<10;d+=2)a.line([x,wcY(1e3*10**(d/10)),0],[x,wcY(1e3*10**((d+1)/10)),0],faint,.6);a.label([x+.05,wcY(1.5e4),0],'Toba?')}
  if(k===0)say='the first dot, at Jebel Irhoud, about 315,000 years ago · no one gives a headcount this old';
  if(k>=last)say='one to nine billion · '+Math.round(gens).toLocaleString('en')+' generations of 26.9 years since the oldest headcount · the dashed mark at Toba, 1,000 to 10,000 people about 70,000 years ago, is proposed by some and contested, and is not in the count';
  else if(k>=1&&k<=R.length&&!say)say='';
  caption(a,k+' of '+last+' · '+say+(k>=1&&k<last?' · generation '+Math.round(gens).toLocaleString('en'):''));
}
// The population on the globe: step 3 of the simulation. One thousand dots a slice, each a thousandth of the people
// then, travelling to the next slice's places (paired along a Hilbert curve), over the coast of the time (the Axis Mundi
// globe's epochs) and today's coast beneath. The globe turns to face where most of the dots are.
let psSim=null,psLoading=false,psStreams=[],psSlave=[];const psOcc=[];
// A tap pins the globe where it faces now (drag still turns it); a second tap lets it follow the dots again.
const psPin={on:false,yaw:0,lastYaw:0};
function populationGlobeTap(){psPin.on=!psPin.on;psPin.yaw=psPin.lastYaw;return true}
const psUnpack=b64=>{const s=atob(b64),out=new Uint8Array(16200);for(let i=0;i<16200;i++)out[i]=(s.charCodeAt(i>>3)>>(7-(i&7)))&1;return out};
function populationGlobe(a){
  if(!psSim&&!psLoading){psLoading=true;import('./population-sim.js').then(m=>{psSim=m.SIM;psStreams=m.STREAMS||[];psSlave=m.SLAVE_PERIODS||[]});if(!glEpochs&&!glLoading){glLoading=true;import('./earth-epochs.js').then(m=>{glEpochs=m.EPOCHS;glPeople=m.PEOPLE;glToday=m.PEOPLE_TODAY})}}
  const R=GLOBE_R,g=j=>Math.max(0,Math.min(1,a.t-j+(j?1:2)));
  const n=psSim?psSim.length:29,last=n,k=Math.max(0,Math.min(a.turn,last));
  // Where the globe faces: the mean longitude of each slice's dots, eased from one to the next.
  // Facing: the dots' mean longitude, pulled toward the movements of that turn (each stream weighs as 250 dots).
  const face=s=>{if(!psSim)return 20;const c=Math.min(s,n-1),d=psSim[c].dots;let x=0,y=0;for(let i=0;i<d.length;i+=2){x+=Math.cos(d[i]*Math.PI/180);y+=Math.sin(d[i]*Math.PI/180)}
    if(c<n-1){const Y0=2026-psSim[c].ya,Y1=2026-psSim[c+1].ya;psStreams.forEach(st=>{if(Math.min(Y1,st.y1)<Math.max(Y0,st.y0))return;const m=(st.from[1]+st.to[1])/2*(Math.abs(st.from[1]-st.to[1])>180?0:1)+(Math.abs(st.from[1]-st.to[1])>180?180:0);x+=250*Math.cos(m*Math.PI/180);y+=250*Math.sin(m*Math.PI/180)})}
    return Math.atan2(y,x)*180/Math.PI};
  let yaw=face(0)*Math.PI/180;for(let j=1;j<=Math.min(last-1,Math.floor(a.t)+1);j++){let d=face(j)*Math.PI/180-yaw;d=((d+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;yaw+=d*brEase(a.t-j+1)}
  if(psPin.on)yaw=psPin.yaw;else psPin.lastYaw=yaw;
  const at=(lat,lon,r=R)=>gRot(gUnit(lat,lon),yaw).map(v=>v*r),ln=(p,q,c,w)=>a.line(p,q,c,p[2]+q[2]>0?w:w*.3);
  const f0=g(0);
  for(const lat of [-60,-30,0,30,60]){const m=Math.round(72*f0);for(let s=0;s<m;s++)ln(at(lat,s*5),at(lat,(s+1)*5),faint,lat?.25:.45)}
  for(let lon=0;lon<360;lon+=30){const m=Math.round(36*f0);for(let s=0;s<m;s++)ln(at(-90+s*5,lon),at(-90+(s+1)*5,lon),faint,.25)}
  const ringDraw=(rs,f,c,w)=>rs.forEach(rr=>{const m=Math.floor(f*(rr.length/2-1));for(let s=0;s<m;s++)ln(at(rr[2*s+1],rr[2*s]),at(rr[2*s+3],rr[2*s+2]),c,w)});
  ringDraw(LAND,f0,faint,.3);
  if(!psSim){caption(a,'loading the simulation');return}
  // The coast of the time, the epoch nearest the slice, drawing out as the next draws in.
  const yaOf=j=>psSim[Math.min(j,n-1)].ya;
  if(glEpochs){const eAt=j=>glEpochAt(yaOf(j)/1000),eNow=eAt(k),ePrev=k?eAt(k-1):eNow,fk=k?g(k):1;
    if(ePrev!==eNow){ringDraw(ePrev.ka?ePrev.coasts:LAND,1-fk,PALE,.55);ringDraw(eNow.ka?eNow.coasts:LAND,fk,PALE,.55)}else ringDraw(eNow.ka?eNow.coasts:LAND,f0,PALE,.55)}
  // The dots: slice k, travelling to slice k+1 as the next turn grows.
  const cur=Math.min(k,n-1),nxt=Math.min(cur+1,n-1),u0=k<n-1?g(cur+1):0,u=brEase(u0),A=psSim[cur].dots,B=psSim[nxt].dots;
  // Each dot also wanders, a random walk of 30 km a generation: over the turn it strays about 30 km × √(generations)
  // and comes back to its path by the turn's end. It stays on peopled cells of this slice or the next.
  if(!psOcc[cur])psOcc[cur]=psUnpack(psSim[cur].occ);if(!psOcc[nxt])psOcc[nxt]=psUnpack(psSim[nxt].occ);
  const amp=psSim[cur].wander_km/111*Math.sin(Math.PI*u0),tt=a.t;
  const peopled=(la,lo)=>{const i=Math.min(89,Math.max(0,Math.floor((90-la)/2))),j=((Math.floor((lo+180)/2)%180)+180)%180,c=i*180+j;return psOcc[cur][c]||psOcc[nxt][c]};
  for(let i=0;i<A.length;i+=2){let lo=A[i],la=A[i+1],lo2=B[i],la2=B[i+1],dl=lo2-lo;if(dl>180)dl-=360;if(dl<-180)dl+=360;
    let pla=la+(la2-la)*u,plo=lo+dl*u;
    if(amp>0){const h=i*.618034,s1=Math.sin(tt*2.1+h*6.3)+.6*Math.sin(tt*3.7+h*11.1),s2=Math.cos(tt*1.7+h*8.9)+.6*Math.sin(tt*4.3+h*5.7);
      let sc=amp/1.17;for(let tries=0;tries<3;tries++){const qa=pla+sc*s1,qo=plo+sc*s2/Math.max(.25,Math.cos(pla*Math.PI/180));if(peopled(qa,qo)){pla=qa;plo=qo;break}sc/=2}}
    const P=at(pla,plo,R*1.004);a.dot(P,P[2]>0?1.5:.7,'#f0c27a')}
  // Known movements in this turn's span: an arc, and dots flowing along it, more for larger movements.
  const Y0=2026-psSim[cur].ya,Y1=2026-psSim[nxt].ya,moving=[],modes={};
  if(k<n-1)psStreams.forEach(st=>{const lo=Math.max(Y0,st.y0),hi=Math.min(Y1,st.y1);if(hi<lo)return;
    let eff=null;if(st.periods){eff=st.periods.reduce((s,p)=>s+p[2]*Math.max(0,Math.min(Y1,p[1])-Math.max(Y0,p[0])+1)/(p[1]-p[0]+1),0)}else if(st.size){if(st.slavePeriods){const tot=psSlave.reduce((s,p)=>s+p[1],0),inn=psSlave.filter(p=>p[0]+24>=Y0&&p[0]<=Y1).reduce((s,p)=>s+p[1],0);eff=st.size*inn/tot}else eff=st.size*Math.max(1,hi-lo)/Math.max(1,st.y1-st.y0)}
    if(eff!==null&&eff<1)return;
    const nd=eff===null?3:Math.min(18,Math.max(2,Math.round(Math.sqrt(eff/20000)))),c=st.kind==='forced'?'#d9826b':st.kind==='europe'?'#8fc1f0':st.kind==='asian'?'#c39bd3':st.kind==='within'?'#7fd1b9':st.kind==='modern'?'#e6e6e6':green;
    // How they went: land hugs the ground, solid; sea a low dashed arc; land and sea long dashes; air a high dotted arc.
    const md=st.mode||'land',lift=md==='air'?.18:md==='sea'?.05:md==='land and sea'?.03:.012,on=s=>md==='land'?true:md==='sea'?s%2===0:md==='air'?s%3===0:s%3!==2;
    const u1=gUnit(st.from[0],st.from[1]),v1=gUnit(st.to[0],st.to[1]),om=Math.acos(Math.max(-1,Math.min(1,u1[0]*v1[0]+u1[1]*v1[1]+u1[2]*v1[2])));if(!(om>1e-3))return;
    const pt=s=>{const so=Math.sin(om),w=[Math.sin((1-s)*om)/so,Math.sin(s*om)/so],q=u1.map((x,d)=>w[0]*x+w[1]*v1[d]);return gRot(q,yaw).map(x=>x*R*(1+lift*Math.min(1,om/.8+.2)*Math.sin(Math.PI*s)))};
    for(let s=0;s<30;s++)if(on(s))ln(pt(s/30),pt((s+1)/30),c,md==='air'?.35:.45);
    for(let j=0;j<nd;j++){const s=((tt*.35+j/nd)%1+1)%1,P=pt(s);a.dot(P,P[2]>0?1.4:.6,c)}
    const label=st.kind==='forced'?'the Atlantic slave trade (sea)':st.kind==='europe'?'European migration (sea)':st.kind==='asian'?'Asian migration':st.kind==='modern'?'migration since 1990 (land and air)':st.name+' ('+md+')';if(!moving.includes(label))moving.push(label);modes[md]=(modes[md]||0)+1});
  const s=psSim[cur],when=s.year?(s.year<1?(-s.year)+' BC':s.year<1000?s.year+' CE':String(s.year)):s.ya.toLocaleString('en')+' years ago';
  const sig=v=>{const p=10**Math.max(0,Math.floor(Math.log10(v))-1);return Math.round(v/p)*p},nm=v=>{v=sig(v);return v>=1e9?(v/1e9).toLocaleString('en')+' billion':v>=1e6?(v/1e6).toLocaleString('en')+' million':v.toLocaleString('en')};
  let say=k>=last?'200,000 years ago to 2023 · '+n+' slices, each 1,000 dots · counts are published ranges; where they stand comes from dated sites before 1 CE and from Maddison\'s countries after':
    when+' · '+(s.hi>s.lo?nm(s.lo)+' to '+nm(s.hi):nm(s.mid))+' people · one dot for '+nm(s.mid/1000)+' · '+s.src+(moving.length?' · moving: '+moving[0]+(moving.length>1?' and '+(moving.length-1)+' more ('+Object.entries(modes).map(([m,c])=>c+' '+m).join(', ')+')':''):'')+(k<n-1?' · to the next slice, '+Math.round(s.gens).toLocaleString('en')+(Math.round(s.gens)===1?' generation':' generations')+', dots stray about '+s.wander_km.toLocaleString('en')+' km ('+s.disp+')':'');
  caption(a,Math.min(k,last)+' of '+last+' · '+say+(psPin.on?' · view pinned: tap to let it turn':' · tap to pin the view'));
}
// The bottleneck study: each proposed squeeze on human numbers, as a box of its years and its sizes, on a log clock
// across and a log size up. Colour is the kind of number: blue an effective size (a genetic measure, often a tenth of
// the headcount or less), amber a headcount. Line is the standing: solid accepted, dashed debated, dotted largely
// rejected. Behind, faint, the world headcount of the count by generations, for scale. From the session's
// bottlenecks.md, a reader's survey of the papers with a read status for each (mostly abstracts, a dozen full texts),
// December 15, 2026. [name, oldest years ago, youngest, smallest size, largest, kind (ne|census|hyp), standing
// (accepted|debated|rejected), words]
const BN=[
  ['an ancestral size',1500000,1200000,18500,26000,'ne','accepted',"Homo ancestors before 1.2 million years ago: an effective size of about 18,500, under 26,000 (Huff 2010) · a coalescent value, not a headcount"],
  ['the Hu bottleneck',930000,813000,1280,1280,'ne','debated',"930,000 to 813,000 years ago: about 1,280 (Hu et al. 2023), an effective size, though called breeding individuals · three independent tests (Deng, Nielsen & Song; Cousins & Durvasula; Terhorst, all 2025) do not find it; Hu's group replied in 2026"],
  ['early Homo sapiens',300000,100000,7000,16000,'ne','accepted',"300,000 to 100,000 years ago, Africa: effective size about 7,000 to 16,000 (Li & Durbin 2011; Gutenkunst 2009; Gravel 2011) · population structure alone can bend these curves (Ragsdale 2023; Mazet 2016); no headcount for this span was opened"],
  ['the African dip',80000,50000,5700,16100,'ne','debated',"80,000 to 50,000 years ago: Yoruba effective size from 16,100 down to 5,700 (Li & Durbin 2011) · the dip repeats across methods; whether it was a real fall in numbers, and why, is open"],
  ['Toba',74000,74000,1000,10000,'hyp','rejected',"about 74,000 years ago: the Toba super-eruption, said to have cut people to 1,000 to 10,000 (Ambrose 1998) · largely rejected: Lake Malawi shows no volcanic winter (Lane 2013); people kept on at Pinnacle Point (Smith 2018) and Shinfa-Metema (Kappelman 2024)"],
  ['out of Africa',60000,50000,880,3000,'ne','accepted',"about 60,000 to 50,000 years ago: the founders of everyone outside Africa, an effective size of about 900 to 3,000 depending on the model (880 Ragsdale & Gravel 2019; 1,861 Gravel 2011; 2,100 Gutenkunst 2009)"],
  ['Aurignacian Europe',42000,33000,800,3300,'census','debated',"42,000 to 33,000 years ago, western and central Europe: a headcount of about 1,500 (800 to 3,300) (Schmidt & Zimmermann 2019) · one method"],
  ['Europe in the cold',30000,23000,130000,330000,'census','debated',"30,000 to 23,000 years ago, Europe: a modelled headcount falling from about 330,000 to 130,000 into the coldest of the Ice Age (Tallavaara 2015)"],
  ['the first Americans',25000,16000,80,5400,'ne','accepted',"the founders of the Americas, waiting in Beringia for some 2,400 to 9,000 years: an effective size from under 80 (Hey 2005) to 5,400 (Kitchen 2008), most estimates in the hundreds to low thousands · White Sands puts people south of the ice by 23,000 years ago"],
  ['the Y squeeze',8000,4000,null,null,'ne','accepted',"8,000 to 4,000 years ago: men's lines alone shrank, to about a seventeenth to a twentieth of women's (Karmin 2015) · a fall in father lines, not in people; Zeng 2018 reads it as rivalry between patrilineal clans"],
  ['the Black Death',680,673,null,null,'census','accepted',"1346 to 1353: 30% to 60% of Europe died, up to 50 million deaths (Wikipedia; regional toll varied, Izdebski 2022)"],
  ['the Americas after 1492',534,426,4500000,78200000,'census','accepted',"1492 to about 1600: from 60.5 million (44.8 to 78.2) down by about 90% to 6.1 million (Koch 2019, the median of 119 estimates)"]
];
const bnX=ya=>-1+2*(Math.log10(1600000)-Math.log10(ya))/(Math.log10(1600000)-Math.log10(200)),bnY=s=>-.62+1.3*(Math.log10(s)-1)/8;
function bottleneckStudy(a){
  const last=BN.length,k=Math.max(0,Math.min(a.turn,last)),g=j=>Math.max(0,Math.min(1,a.t-j+(j?1:2)));
  a.line([-1,-.62,0],[1,-.62,0],faint,.6);a.line([-1,-.62,0],[-1,.68,0],faint,.6);
  for(const [ya,w] of [[1500000,'1.5 million years ago'],[100000,'100,000'],[10000,'10,000'],[1000,'1,000'],[200,'200']]){const x=bnX(ya);a.line([x,-.62,0],[x,-.64,0],faint,.6);a.label([x,-.7,0],w)}
  for(let e=1;e<=9;e++){const y=bnY(10**e);a.line([-1,y,0],[-1.02,y,0],faint,.6);a.label([-1.12,y,0],(10**e).toLocaleString('en').replace(/,000,000,000$/,' billion').replace(/,000,000$/,' million'))}
  a.label([-1.06,.8,0],'size');a.label([0,-.8,0],'years ago, on a log clock');
  // Behind: the world headcount of the count by generations (its middle), faint, where it reaches.
  for(let i=1;i<WC_ROWS.length;i++){const p=WC_ROWS[i-1],r=WC_ROWS[i];if(p[0]>1600000||r[0]<200)continue;a.line([bnX(p[0]),bnY(wcMid(p)),0],[bnX(r[0]),bnY(wcMid(r)),0],PALE,.5)}
  a.label([bnX(3000),bnY(9e7),0],'world headcount');
  BN.forEach((b,i)=>{const f=g(i);if(!f)return;const [nm,y0,y1,s0,s1,kind,st]=b,c=kind==='census'?warm:kind==='hyp'?faint:cool;
    const x0=bnX(y0),x1=Math.max(bnX(y1),x0+.02),cur=i===k;
    const seg=(p,q,w)=>{if(st==='accepted')a.line(p,mix(p,q,f),c,w);else{const n=st==='debated'?10:18;for(let d=0;d<2*n*f;d+=2)a.line(mix(p,q,d/(2*n)),mix(p,q,Math.min(f,(d+1)/(2*n))),c,w)}};
    if(s0===null){const yy=bnY(kind==='census'?3e7:3e3),P=[(x0+x1)/2,yy+.06,0],Q=[(x0+x1)/2,yy-.06,0];seg(P,Q,cur?1.4:.9);if(f>=1&&cur)a.label([(x0+x1)/2,yy+.1,0],nm);return}
    const yA=bnY(s0),yB=bnY(Math.max(s1,s0*1.15)),w=cur?1.4:.9;
    seg([x0,yA,0],[x1,yA,0],w);seg([x1,yA,0],[x1,yB,0],w);seg([x1,yB,0],[x0,yB,0],w);seg([x0,yB,0],[x0,yA,0],w);
    if(f>=1&&cur)a.label([(x0+x1)/2,yB+.05,0],nm)});
  const say=k>=last?'effective sizes (blue) sit far below headcounts (amber) because they measure genetic variety, not people; the one deep bottleneck in this record that most scholars accept is out of Africa, a founder group, while Toba is largely set aside and the Hu bottleneck is under test':BN[k][7]+' · '+({accepted:'accepted',debated:'debated',rejected:'largely rejected'})[BN[k][6]];
  caption(a,k+' of '+last+' · '+say);
}
// Who passes which line: you, two parents, four grandparents, back five generations to 32 ancestors. Mitochondria come
// down only through mothers and the Y chromosome only from father to son, so each line is one thread among them all.
function lineInheritance(a){
  const G=5,y=g=>-.55+g*.27,x=(g,k)=>-.95+1.9*(k+.5)/2**g,pt=(g,k)=>[x(g,k),y(g),0],mom=warm,dad=cool;
  const shown=g=>Math.max(0,Math.min(1,a.t-g+1));
  a.line([-1.04,y(0),0],[-1.04,y(G),0],faint,.6);
  for(let g=0;g<=G;g++){a.line([-1.07,y(g),0],[-1.04,y(g),0],faint,.6);a.label([-1.13,y(g),0],String(g))}
  a.label([-1.04,y(G)+.22,0],'generations back');
  for(let g=1;g<=G;g++){const f=shown(g);if(!f)continue;
    for(let k=0;k<2**(g-1);k++)for(const j of [2*k,2*k+1]){const P=pt(g-1,k),Q=pt(g,j);a.line(P,mix(P,Q,f),faint,.5);if(f>=1)a.dot(Q,g<4?2.6:2,faint,false)}}
  a.dot(pt(0,0),3,'#d8d8d8',false);a.label([0,y(0)-.07,0],'you');
  if(shown(1)>=1){a.label([x(1,0),y(1)-.07,0],'mother');a.label([x(1,1),y(1)-.07,0],'father')}
  // The two threads: mother's mother's mother… down the left edge, father's father's father… down the right.
  const thread=(f,edge,c)=>{let left=f*G;for(let g=1;g<=G&&left>0;g++){const u=Math.min(1,left),P=pt(g-1,edge(g-1)),Q=pt(g,edge(g));a.line(P,mix(P,Q,u),c,1.3);if(u>=1)a.dot(Q,2.8,c,false);left-=1}};
  const fm=Math.max(0,Math.min(1,a.t-G)),ff=Math.max(0,Math.min(1,a.t-G-1));
  if(fm){thread(fm,()=>0,mom);a.dot(pt(0,0),3,mom,false)}
  if(ff)thread(ff,g=>2**g-1,dad);
  if(fm>=1)a.label([x(G,0)+.08,y(G)+.1,0],"mother's line");
  if(ff>=1)a.label([x(G,2**G-1)-.08,y(G)+.1,0],"father's line");
  const k=Math.min(a.turn,8),says=[
    'you',
    'your mother and your father',
    'four grandparents',
    'eight great-grandparents',
    'sixteen ancestors four generations back',
    'thirty-two ancestors five generations back, each giving you a share of your DNA',
    "the mother's line: every child gets mitochondria from the mother, and only daughters pass them on, so yours came down one thread: your mother's mother's mother…",
    "the father's line: the Y chromosome passes from a father to his sons only, so a man's came down one thread: his father's father's father… A woman has no Y; her father's line is her father's",
    "two threads among thirty-two. The mother's tree follows the first back some 6,000 to 7,000 generations to the root mother, the father's tree the second some 8,000 to 9,500 to the root father, at 25 to 30 years a generation"];
  caption(a,k+' of 8 · '+says[k]);
}
// The fan and the tree in one figure. You sit at the bottom point; your ancestors double upward for five
// generations; above them the two deep trees hang from their roots, today along their foot. Your mother's thread
// leaves the fan's left edge and climbs her tree to the root mother, your father's the right edge to the root father.
// The fan widens going back while the trees narrow: both are true at once.
const fanPick={mom:null,dad:null};
const FAN_EDGE=[0,1].map(s=>{const T=ORG[s],tips=T.rows.map((n,i)=>i).filter(i=>T.rows[i][5]).sort((u,v)=>T.x[u]-T.x[v]);return s?tips[tips.length-1]:tips[0]});
const fanUp=(s,i)=>{const out=[i];while(i){i=ORG[s].rows[i][1];out.push(i)}return out};
function oneTreeFan(a){
  const G=5,yf=g=>-.72+g*.085,xf=(g,k)=>-.95+1.9*(k+.5)/2**g,pf=(g,k)=>[xf(g,k),yf(g),0];
  const yt=-.2,yA=age=>yt+1.0*(age/ORG_TOP),mom=warm,dad=cool;orgSeen.length=0;
  // Axes: generations up the fan, years up the tree.
  a.line([-1.04,yf(0),0],[-1.04,yf(G),0],faint,.6);
  for(let g=0;g<=G;g++){a.line([-1.07,yf(g),0],[-1.04,yf(g),0],faint,.6);if(g%5===0||g===1)a.label([-1.13,yf(g),0],String(g))}
  a.label([-1.04,yf(0)-.08,0],'generations back');
  a.line([-1.04,yA(0),0],[-1.04,yA(ORG_TOP),0],faint,.6);
  for(const age of [0,50,100,150,200,250,300]){const y=yA(age);a.line([-1.07,y,0],[-1.04,y,0],faint,.6);
    if(age%100===0||age===50)a.label([-1.17,y,0],age?(age*1000).toLocaleString('en'):'today')}
  a.label([-1.04,yA(ORG_TOP)+.08,0],'years ago');
  // The two trees, faint, hanging from one people.
  const [Fr,Mr]=[YT_IDX[0][2],MT_ROWS[0][2]];
  a.line([0,yA(ORG_TOP),0],[0,yA(Mr),0],faint,1.3);
  for(const s of [0,1]){const T=ORG[s],rows=T.rows;
    rows.forEach((n,i)=>{const Q=[T.x[i],yA(n[2]),0];
      if(i){const p=n[1],pts=orgCurve([T.x[p],yA(rows[p][2]),0],Q);if(n[5])pts.push([Q[0],yt,0]);for(let j=0;j<pts.length-1;j++)a.line(pts[j],pts[j+1],faint,.5)}
      a.dot(Q,i?1.8:2.6,faint,false);orgSeen.push([s,i,Q]);
      if(n[5]){a.dot([Q[0],yt,0],1.8,faint);orgSeen.push([s,i,[Q[0],yt,0]])}})}
  // The fan: you, two parents, four grandparents … thirty-two.
  const shown=g=>Math.max(0,Math.min(1,a.t-g+1));
  for(let g=1;g<=G;g++){const f=shown(g);if(!f)continue;
    for(let k=0;k<2**(g-1);k++)for(const j of [2*k,2*k+1]){const P=pf(g-1,k),Q=pf(g,j);a.line(P,mix(P,Q,f),faint,.5);if(f>=1)a.dot(Q,g<3?2.4:1.6,faint,false)}}
  a.dot(pf(0,0),3,'#d8d8d8',false);a.label([0,yf(0)-.07,0],'you');
  if(shown(1)>=1){a.label([xf(1,0)-.09,yf(1),0],'mother');a.label([xf(1,1)+.09,yf(1),0],'father')}
  // Your two threads: up the fan's edge, across to a living line, and up its tree to the root.
  const mi=fanPick.mom??FAN_EDGE[0],fi=fanPick.dad??FAN_EDGE[1];
  const thread=(s,tip,edge)=>{const T=ORG[s],rows=T.rows,pts=[pf(0,0)];for(let g=1;g<=G;g++)pts.push(pf(g,edge(g)));
    const fan=pts.length;pts.push([T.x[tip],yt,0]);const up=fanUp(s,tip);pts.push([T.x[tip],yA(rows[tip][2]),0]);
    for(let j=1;j<up.length;j++){const c=up[j-1],p=up[j];pts.push(...orgCurve([T.x[c],yA(rows[c][2]),0],[T.x[p],yA(rows[p][2]),0]).slice(1))}
    return {pts,fan,up}};
  const run=(th,f0,f1,c)=>{const n=th.pts.length-1;let left=f0*(th.fan-1)+f1*(n-th.fan+1);
    for(let j=0;j<n&&left>0;j++){const u=Math.min(1,left);a.line(th.pts[j],mix(th.pts[j],th.pts[j+1],u),c,1.3);left-=1}};
  const M=thread(0,mi,()=>0),F=thread(1,fi,g=>2**g-1);
  const c01=x=>Math.max(0,Math.min(1,x));
  run(M,c01(a.t-G),c01(a.t-G-2),mom);run(F,c01(a.t-G-1),c01(a.t-G-3),dad);
  const named=(th,s,on)=>{if(!on)return;const T=ORG[s],rows=T.rows;
    a.label([T.x[th.up[0]],yt-.05,0],rows[th.up[0]][0]);
    th.up.slice(1).forEach(i=>{const n=rows[i];a.dot([T.x[i],yA(n[2]),0],2.4,s?dad:mom,false);
      if(i&&!ORG_NAMED[s].has(n[0]))return;a.label([T.x[i]+(s?.07:-.07),yA(n[2])+.02,0],i?n[0]:'root '+(s?'father':'mother'))})};
  named(M,0,a.t>=G+3);named(F,1,a.t>=G+4);
  if(a.t>=G+5)a.line([0,yA(Fr),0],[0,yA(Mr),0],'#d8d8d8',1.3);
  const k=Math.min(a.turn,10),mt=ORG[0].rows[mi][0],ft=ORG[1].rows[fi][0];
  const path=(s,th)=>th.up.slice(1,-1).map(i=>ORG[s].rows[i][0]).join(', ');
  const says=['you','your mother and your father','four grandparents','eight great-grandparents','sixteen ancestors',
    'thirty-two ancestors five generations back: the fan doubles every generation',
    "your mother's line: mother's mother's mother… up the fan's left edge",
    "your father's line: father's father's father… up the fan's right edge",
    "if your mother line is "+mt+", the thread climbs her tree"+(path(0,M)?" through "+path(0,M):" straight")+" to the root mother, "+yearsAgo(Mr),
    "if your father line is "+ft+", the thread climbs his tree"+(path(1,F)?" through "+path(1,F):" straight")+" to the root father, "+yearsAgo(Fr),
    "going back the fan widens and the trees narrow: your ancestors double, while the threads of everyone alive meet in two people inside one people · tap a living line to make it yours"];
  if(orgPick.at){const [s,i]=orgPick.at;caption(a,orgAbout(s,i)+' · tap again to let go');return}
  caption(a,k+' of 10 · '+says[k]);
}
function oneTreeFanTap(ev){
  let best=null,bd=Infinity;for(const [s,i,p] of orgSeen){const q=ev.projectPoint(p),d=Math.hypot(q[0]-ev.x,q[1]-ev.y);if(d<bd){bd=d;best=[s,i]}}
  if(!best||bd>22){if(orgPick.at){orgPick.at=null;return true}return false}
  const [s,i]=best;
  if(ORG[s].rows[i][5]){if(s)fanPick.dad=i;else fanPick.mom=i;orgPick.at=null;return true}
  orgPick.at=orgPick.at&&orgPick.at[0]===s&&orgPick.at[1]===i?null:best;return true;
}
// Many leaves: five people under the same today line, each with a fan of ancestors back four generations. Each
// person's father and the next person's mother are siblings, so neighbours are first cousins: their fans share a
// grandparent couple and everyone above it, and overlap by half. Each leaf's threads climb to its own twigs, and the
// twigs join at the forks. The trees above are drawn faint, as in One tree and you.
const LEAF_MOM=(()=>{const T=ORG[0],t=T.rows.map((n,i)=>i).filter(i=>T.rows[i][5]).sort((u,v)=>T.x[u]-T.x[v]);return [0,2,5,7,10].map(j=>t[j])})();
const LEAF_DAD=(()=>{const T=ORG[1],t=T.rows.map((n,i)=>i).filter(i=>T.rows[i][5]).sort((u,v)=>T.x[u]-T.x[v]);return [0,4,9,14,18].map(j=>t[j])})();
function manyLeaves(a){
  const G=4,N=5,W=.6,cx=p=>(p-2)*W/2,yf=g=>-.78+g*.09,xf=(p,g,k)=>cx(p)-W/2+W*(k+.5)/2**g,pf=(p,g,k)=>[xf(p,g,k),yf(g),0];
  const yt=-.18,yA=age=>yt+1.0*(age/ORG_TOP);orgSeen.length=0;
  a.line([-1.04,yf(0),0],[-1.04,yf(G),0],faint,.6);
  for(let g=0;g<=G;g++){a.line([-1.07,yf(g),0],[-1.04,yf(g),0],faint,.6);if(!g||g===G)a.label([-1.13,yf(g),0],String(g))}
  a.label([-1.04,yf(0)-.08,0],'generations back');
  a.line([-1.04,yA(0),0],[-1.04,yA(ORG_TOP),0],faint,.6);
  for(const age of [0,50,100,150,200,250,300]){const y=yA(age);a.line([-1.07,y,0],[-1.04,y,0],faint,.6);
    if(age%100===0||age===50)a.label([-1.17,y,0],age?(age*1000).toLocaleString('en'):'today')}
  a.label([-1.04,yA(ORG_TOP)+.08,0],'years ago');
  const [Fr,Mr]=[YT_IDX[0][2],MT_ROWS[0][2]];
  a.line([0,yA(ORG_TOP),0],[0,yA(Mr),0],faint,1.3);
  for(const s of [0,1]){const T=ORG[s],rows=T.rows;
    rows.forEach((n,i)=>{const Q=[T.x[i],yA(n[2]),0];
      if(i){const p=n[1],pts=orgCurve([T.x[p],yA(rows[p][2]),0],Q);if(n[5])pts.push([Q[0],yt,0]);for(let j=0;j<pts.length-1;j++)a.line(pts[j],pts[j+1],faint,.5)}
      a.dot(Q,i?1.8:2.6,faint,false);orgSeen.push([s,i,Q]);if(n[5]){a.dot([Q[0],yt,0],1.8,faint);orgSeen.push([s,i,[Q[0],yt,0]])}})}
  // The leaves: you first, then your cousins on either side, then theirs. A shared ancestor is one dot.
  const order=[2,1,3,0,4],shownAt=p=>p===2?0:p===1||p===3?1:2,grow=p=>Math.max(0,Math.min(1,a.t-shownAt(p)));
  const seen=new Set(),inkOf=p=>p===2?'#d8d8d8':faint;
  for(const p of order){const f=p===2?Math.max(0,Math.min(1,a.t+1)):grow(p);if(!f)continue;
    for(let g=1;g<=G;g++){const fg=Math.max(0,Math.min(1,f*G-(g-1)));if(!fg)continue;
      for(let k=0;k<2**(g-1);k++)for(const j of [2*k,2*k+1]){let P=pf(p,g-1,k),Q=pf(p,g,j);
        // parents of neighbours fall on one spot but are two people, siblings: set them apart a little
        if(g===1)Q=[Q[0]+(j?-.012:.012),Q[1],0];if(g===2)P=[P[0]+(k?-.012:.012),P[1],0];
        a.line(P,mix(P,Q,fg),inkOf(p),p===2?.8:.5);
        const key=g+':'+Q[0].toFixed(4);if(fg>=1&&!seen.has(key)){seen.add(key);a.dot(Q,g<3?2.2:1.5,inkOf(p),false)}}}
    a.dot(pf(p,0,0),2.8,inkOf(p),false);if(f>=1)a.label([cx(p),yf(0)-.07,0],p===2?'you':Math.abs(p-2)===1?'cousin':'leaf')}
  // The grandparent couples you share with each cousin.
  if(a.t>=1.5)for(const [p,k] of [[2,0],[2,1],[2,2],[2,3]])a.ring(pf(p,2,k),.03,'#d8d8d8',.8);
  // The threads: each leaf's mother line up its fan's left edge to its twig and on to the root mother, and the father line up the right.
  const c01=x=>Math.max(0,Math.min(1,x));
  const thread=(p,s,tip)=>{const T=ORG[s],rows=T.rows,pts=[pf(p,0,0)];for(let g=1;g<=G;g++)pts.push(pf(p,g,s?2**g-1:0));
    const top=pts[pts.length-1];pts.push(...orgCurve(top,[T.x[tip],yt,0],10).slice(1));
    const up=fanUp(s,tip);pts.push([T.x[tip],yA(rows[tip][2]),0]);
    for(let j=1;j<up.length;j++){const c=up[j-1],q=up[j];pts.push(...orgCurve([T.x[c],yA(rows[c][2]),0],[T.x[q],yA(rows[q][2]),0]).slice(1))}
    return pts};
  const run=(pts,f,c)=>{let left=f*(pts.length-1);for(let j=0;j<pts.length-1&&left>0;j++){const u=Math.min(1,left);a.line(pts[j],mix(pts[j],pts[j+1],u),c,1.1);left-=1}};
  for(let p=0;p<N;p++){run(thread(p,0,LEAF_MOM[p]),c01(a.t-3),warm);run(thread(p,1,LEAF_DAD[p]),c01(a.t-4),cool)}
  if(a.t>=4)LEAF_MOM.forEach(i=>a.label([ORG[0].x[i],yt+.05,0],ORG[0].rows[i][0]));
  if(a.t>=5)LEAF_DAD.forEach(i=>a.label([ORG[1].x[i],yt+.05,0],ORG[1].rows[i][0]));
  if(a.t>=5){a.label([.07,yA(Mr),0],'root mother');a.label([.07,yA(Fr),0],'root father')}
  if(orgPick.at){const [s,i]=orgPick.at;caption(a,orgAbout(s,i)+' · tap again to let go');return}
  const k=Math.min(a.turn,5),says=[
    'one leaf: you, and your ancestors back four generations',
    "your cousins on either side: each of your parents has a sibling, so a cousin's leaf shares a grandparent couple with yours, and everyone above it",
    'more leaves: each overlaps its neighbours by half; leaves two apart do not touch yet, but further back they would',
    "each leaf's mother thread climbs its fan's left edge to its own twig, and the twigs join at the forks on the way to the root mother: a fork is where the threads of leaves meet",
    "the father threads climb the right edges and join on the father's tree, up to the root father",
    'about eight billion leaves hang like this. Thirty generations back each fan has a billion slots, more than there were people, so the same ancestors fill many slots and every fan folds into one people: the trunk'];
  caption(a,k+' of 5 · '+says[k]);
}
function sampling(a,fixedSpace=null){
  const space=fixedSpace!==null?fixedSpace:a.turn%16>=8;
  for(let side=0;side<2;side++){
    const raw=cube.concat(side?(space?[O]:axes):[]);
    const pts=raw.map(p=>panel3D(side,p,.33,.56,.42));graph(a,pts.slice(0,8),1,faint,.6);
    if(space&&side)cube.forEach((_,i)=>a.line(pts[i],pts[8],warm,.75));
    pts.forEach((p,i)=>{a.dot(p,space?3.2:2.4,i>=8?warm:null);if(!space)a.ring(p,.33/(side?Math.SQRT2:1),i>=8?warm:faint,.8)});
  }
  caption(a,space?'Real space · simple cubic (8 corners) vs. body-centered cubic (+1 center)':'Reciprocal space · simple cubic (52.4%) vs. FCC Nyquist spheres (74.05%)');
}
const square=[[-1,-1],[1,-1],[1,1],[-1,1]];
function cut(a,pts,values,k){
  const hits=[],poly=[];for(let i=0;i<3;i++){
    const j=(i+1)%3;
    if(values[i]>=0)poly.push(pts[i]);
    if((values[i]>=0)!==(values[j]>=0)){
      const p=mix(pts[i],pts[j],values[i]/(values[i]-values[j]));
      hits.push(p);poly.push(p);
    }
  }
  if(poly.length>=3)a.face(poly.map(p=>panel(k,p)),'#4d85bb22');
  if(hits.length===2)a.line(panel(k,hits[0]),panel(k,hits[1]),warm,2.4);
}
function saddle(a){
  const vals=[1,-1,1,-1,a.bit(a.turn,1)?1:-1];
  const left=a.bit(a.turn,0)?[[0,1,2],[0,2,3]]:[[0,1,3],[1,2,3]];
  for(let k=0;k<2;k++){
    const pts=[...square,[0,0]];
    const tris=k?[[0,1,4],[1,2,4],[2,3,4],[3,0,4]]:left;
    for(const t of tris){const p=t.map(i=>pts[i]);loop(a,p.map(v=>panel(k,v)),faint,.7);cut(a,p,t.map(i=>vals[i]),k)}
    pts.slice(0,k?5:4).forEach((p,i)=>a.dot(panel(k,p),4,vals[i]>0?cool:warm,vals[i]>0));
  }
  caption(a,'Diagonal choice / center sample '+(vals[4]>0?'+1':'−1'));
}
function meshing(a){
  const rad=.61+.18*Math.sin(a.t*TAU/16), slash=a.bit(a.turn,3);
  for(let k=0;k<2;k++)for(const x of [-1,0])for(const y of [-1,0]){
    const pos=[[x,y],[x+1,y],[x+1,y+1],[x,y+1],[x+.5,y+.5]];
    const tris=k?[[0,1,4],[1,2,4],[2,3,4],[3,0,4]]:slash?[[0,1,2],[0,2,3]]:[[0,1,3],[1,2,3]];
    tris.forEach(t=>{const p=t.map(i=>pos[i]);loop(a,p.map(v=>panel(k,v)),faint,.5);cut(a,p,p.map(v=>rad-Math.hypot(...v)),k)});
  }
  caption(a,'Marching triangles · one diagonal / four center triangles');
}
function multigrid(a,fixedMode=null){
 const mode=fixedMode!==null?fixedMode:a.turn%16>=8,dt=a.t%8;
 for(let side=0;side<2;side++){
   const amp=Math.sin(dt*4.5)*(side?Math.exp(-dt*1.15):1);
   const pts=cube.map((p,i)=>panel3D(side,[p[0],p[1]+(mode?0:(pop(i)%2?-1:1)*amp*.24),p[2]],.33,.52,.36));
   graph(a,pts,1,faint,.6);graph(a,pts,2,side?warm:cool,1);const c=panel3D(side,O,.33,.52,.36);
   pts.forEach((p,i)=>{a.dot(p,3, pop(i)%2?warm:cool);if(mode||side){a.line(p,c,faint,.5);if(mode)a.dot(mix(p,c,side?1-dt/8:dt/8),3,green)}});
   if(mode||side)a.dot(c,4,green);
 }
 caption(a,mode?'Restriction / prolongation · eight, one, eight':'Checkerboard / damped checkerboard');
}
function decider(a){
 const E=1+.8*Math.sin(a.t*TAU/16),S=1,values=[E,-S,E,-S],c=(E-S)/2;
 const p=[...square,[0,0]], vals=[...values,c];
 // For this symmetric family the saddle lies exactly at the center.
 const grid=15;for(const x of range(grid))for(const y of range(grid)){
   const u=x/(grid-1),v=y/(grid-1),f=((1-u)*(1-v)+u*v)*E-(u*(1-v)+(1-u)*v)*S;
   a.dot(panel(0,[2*u-1,2*v-1]),1.7,f>=0?cool:warm,f>=0);
 }
 const intersection=range(4).map(i=>mix(p[i],p[(i+1)%4],vals[i]/(vals[i]-vals[(i+1)%4])));
 loop(a,square.map(v=>panel(1,v)),faint);intersection.forEach(v=>a.dot(panel(1,v),3));
 if(Math.abs(c)<1e-8){intersection.forEach(v=>a.line(panel(1,v),panel(1,O),green,2))}
 else for(const [i,j] of c>0?[[0,1],[2,3]]:[[3,0],[1,2]])a.line(panel(1,intersection[i]),panel(1,intersection[j]),green,2);
 a.dot(panel(1,O),4,green,c>=0);caption(a,'Bilinear saddle · '+(Math.abs(c)<1e-8?'pinch':c>0?'bridge':'gap'));
}

function contour(a){
  const qef=a.bit(a.turn,2);
  const remap=(side,p)=>panel(side,[(p[0]-2.5)*.4,(p[1]-2.5)*.4]);
  const cells=new Map();
  for(let x=0;x<5;x++)for(let y=0;y<5;y++){
    const pts=[[x,y],[x+1,y],[x+1,y+1],[x,y+1]];
    const hits=pts.map((p,i)=>edgeCrossing(p,pts[(i+1)%4])).filter(Boolean);
    for(let side=0;side<2;side++)loop(a,pts.map(p=>remap(side,p)),faint,.45);
    if(hits.length!==2)continue;
    a.line(remap(0,hits[0].p),remap(0,hits[1].p),warm,2);
    hits.forEach(h=>a.dot(remap(0,h.p),2.5,warm));
    const pos=solveCellQEF(hits,x,y),p=remap(1,qef?pos.qefPos:pos.netPos);
    cells.set(x+','+y,{p,hits});a.dot(p,3,green);
  }
  for(const [key,c] of cells){
    const [x,y]=key.split(',').map(Number);
    for(const [dx,dy] of [[1,0],[0,1]]){
      const q=cells.get((x+dx)+','+(y+dy));if(q && c.hits.some(h=>q.hits.some(k=>Math.hypot(h.p[0]-k.p[0],h.p[1]-k.p[1])<1e-5)))a.line(c.p,q.p,green,2);
    }
  }
  caption(a,'Wall crossings / '+(qef?'dual contouring · solved normals':'surface nets · blended crossing average'));
}
function silicon(a){
 const u=.05+.9*(a.turn%8)/7, v=.05+.9*((a.turn>>3)%8)/7;
 if(a.bit(a.turn,4)){
   for(let side=0;side<2;side++)for(const i of range(15))for(const j of range(15)){
     const val=side?simplex2D(i/4,j/4):perlin2D(i/4,j/4);
     a.dot(panel(side,[i/7-1,j/7-1]),1.5+Math.abs(val)*1.5,gray(.5+.45*val));
   }
   caption(a,'Procedural fields · square / simplex');
 }else{
   for(let side=0;side<2;side++){
     const p=square.map(v=>panel(side,v));loop(a,p,faint);if(side)a.line(p[0],p[2],faint);
     const q=panel(side,[u*2-1,v*2-1]);
     const weights=side?(u>=v?[1-u,u-v,v,0]:[1-v,0,u,v-u]):[(1-u)*(1-v),u*(1-v),u*v,(1-u)*v];
     p.forEach((pt,i)=>{a.dot(pt,2+weights[i]*6,cool);if(weights[i]>0)a.line(pt,q,cool,.6+2*weights[i])});a.dot(q,4,warm);
   }
   caption(a,'Interpolation footprint · square / triangle');
 }
}
function adaptive(a){
 const tab=Math.floor((a.turn%24)/8);
 const outline=range(67).map(i=>{const ang=1.15+i/66*(TAU-1.1);return [.56*Math.cos(ang),.56*Math.sin(ang)]});
 [0,1].forEach(side=>path(a,outline.map(p=>panel(side,p)),faint,.8));
 if(tab===0){
   range(13).forEach(i=>range(13).forEach(j=>{const p=[i/6-1,j/6-1];a.dot(panel(0,p),1.4,ringSDF(...p)<=0?warm:faint)}));
   SPARSE_LEAVES.forEach(({x0,y0,size,nearSurface})=>{const p=[[x0,y0],[x0+size,y0],[x0+size,y0+size],[x0,y0+size]];loop(a,p.map(v=>panel(1,v)),nearSurface?green:faint,.6)});
 }else if(tab===1){
   range(14).forEach(i=>range(14).forEach(j=>{const p=[i/6.5-1,j/6.5-1];if(ringSDF(...p)<0)a.dot(panel(0,p),2.6,cool)}));
   SPLATS.forEach(s=>{const c=Math.cos(s.angle),d=Math.sin(s.angle);const p=range(24).map(n=>{const u=s.rx*Math.cos(n*TAU/24),v=s.ry*Math.sin(n*TAU/24);return panel(1,[s.cx+c*u-d*v,s.cy+d*u+c*v])});loop(a,p,warm,1);a.dot(panel(1,[s.cx,s.cy]),2,warm)});
 }else{
   for(const i of range(18))for(const j of range(18)){
     const p=[i/8.5-1,j/8.5-1],dist=Math.hypot(...p);
     if(i%4===0)a.dot(panel(0,p),1.6,cool);
     const hash=(Math.imul(i+71,73856093)^Math.imul(j+9,19349663))>>>0;
     if((hash%100)/100<.13+.54*Math.exp(-dist*3))a.dot(panel(1,p),1.8,warm);
   }
 }
 caption(a,['Uniform samples / sparse quadtree','Samples / eleven oriented splats','Regular / variable-density sampling'][tab]);
}
const treeXY=[[170,34],[252,76],[88,76],[252,136],[88,136],[170,168],[252,208],[88,208],[170,246],[170,294]].map(([x,y])=>[(x-170)/150,(164-y)/150,0]);
const zoneXY=[[110,280],[96,164],[224,222],[210,46],[224,106],[96,106],[110,46],[96,222],[224,164],[210,280]].map(([x,y])=>[(x-160)/150,(164-y)/150,0]);
function flash(a){
 const time=a.t%20,reverse=time>=10,step=Math.min(9,time%10);
 const i=Math.floor(step),node=reverse?9-i:i,next=reverse?Math.max(0,node-1):Math.min(9,node+1);
 paths.forEach(([i,j])=>a.line(treeXY[i-1],treeXY[j-1],faint,.7));
 treeXY.forEach((p,k)=>a.dot(p,k===node?5.5:3.3,k===node?warm:null));
 if(a.flag('trails')){const visited=reverse?treeXY.slice(node).reverse():treeXY.slice(0,node+1);path(a,visited,warm,2)}
 a.dot(mix(treeXY[node],treeXY[next],step%1),4.5,warm);caption(a,(reverse?'Ascent':'Descent')+' · '+names[node]);
}
function numogram(a){
 const t=treeXY.map(p=>panel(0,p,.89)),z=zoneXY.map(p=>panel(1,p,.89)),n=a.turn%10;
 paths.forEach(([i,j])=>a.line(t[i-1],t[j-1],faint,.7));
 for(const i of range(5))a.line(z[i],z[9-i],cool,1.5);
 const partner=9-n, current=Math.abs(n-partner),tri=n*(n+1)/2;
 const gate=tri===0?0:1+(tri-1)%9;
 a.line(z[n],z[current],warm,1.5);a.line(z[n],z[gate],green,1.5);
 t.forEach((p,i)=>a.dot(p,i===n?5:3));z.forEach((p,i)=>a.dot(p,i===n?5:3,i===n?warm:null));
 caption(a,names[n]+' / Zone '+n+' · pair '+partner+' · current '+current+' · gate '+gate);
}
function sampleStroke(stroke){
 const tok=stroke.match(/[MLC]|-?\d+(?:\.\d+)?/g),out=[];
 let i=0,last=[0,0];
 const read=()=>[Number(tok[i++]),Number(tok[i++])];
 while(i<tok.length){const op=tok[i++];if(op==='M'||op==='L'){last=read();out.push(last)}else if(op==='C'){
   const start=last,p1=read(),p2=read(),end=read();
   for(let j=1;j<=12;j++){const t=j/12,v=1-t;out.push([0,1].map(k=>start[k]*v**3+3*p1[k]*v*v*t+3*p2[k]*v*t*t+end[k]*t**3))}last=end;
 }else break}
 return out;
}
for(const m of Object.values(MODES))for(const g of [...m.glyphs,...m.flanks])for(const key of ['strokes','baseStrokes','extraStrokes']){
 if(g[key])g[key]=g[key].map(sampleStroke);
}
function letters(a){
 const t=a.turn%24,form=Math.floor(t/8),stage=(t%8)>>1;
 const mode=[MODES.shaddai,MODES.yhwh,MODES.seals][form];
 for(const g of [...mode.glyphs,...(stage===3?mode.flanks:[])]){
   const coord=p=>[(g.cx+p[0]-300)/250,(108-g.cy-p[1])/140,0];
   const strokes=g.strokes||[...g.baseStrokes,...(stage>=1?g.extraStrokes:[])];
   for(const s of strokes){const p=s.map(coord);if(stage===0&&mode.rtl)p.forEach(v=>a.dot(v,1.7));else path(a,p,null,1.8)}
   if(stage>=2)g.rings.forEach(p=>a.dot(coord(p),3.6,warm,false));
 }
 caption(a,[['שדי','יהוה','Charaktêres'][form],['Letterform','Skeleton','Ringed endpoints','Seals'][stage]].join(' · '));
}
const orders=[[1,2,4],[1,4,2],[2,1,4],[2,4,1],[4,1,2],[4,2,1]];
function rosetta(a,variant){
 const dim=variant==='blind'?3:Math.min(3,Math.floor((a.turn%32)/4)),shell=Math.min(2,Math.floor((a.turn%32)/10));
 const radii=variant==='blind'?[1]:variant==='ten'?[1,2,4]:range(shell+1).map(n=>2**n);
 const maxS=radii.at(-1);
 const baseK=variant==='blind'?.54:(a.flag('camera')?(.52/maxS):.13);
 const pts=range(1<<dim).map(i=>cube[i].map((v,j)=>j<dim?baseK*v:0));
 graph(a,pts);pts.forEach((p,i)=>a.dot(p,i===a.turn%pts.length?5:2.8));
 if(dim===3){
   graph(a,pts,2,cool,.85);
   const core=axes.map(v=>scale(v,baseK));
   core.forEach((v,i)=>{a.dot(v,2.7,warm);for(let j=0;j<i;j++)if((i>>1)!==(j>>1))a.line(v,core[j],warm,.7)});
   radii.forEach((s,idx)=>{
     const ks=baseK*s;
     if(s>1){
       const sPts=cube.map(v=>scale(v,ks));
       graph(a,sPts,1,faint,.65);
       if(idx===radii.length-1)graph(a,sPts,2,cool,.7);
       sPts.forEach((p,i)=>a.dot(p,i===a.turn%8&&idx===radii.length-1?4.4:2.1,idx===radii.length-1?cool:faint));
     }
     a.ring(O,ks*Math.sqrt(3),idx===radii.length-1?warm:faint,idx===radii.length-1?.9:.65);
   });
   if(variant==='blind'){let address=0;const visit=[pts[0]];
     for(const mask of orders[Math.floor(a.turn/4)%6]){address|=mask;visit.push(pts[address])}
     path(a,visit,green,2);
   }
 }
 caption(a,variant==='blind'?'T4 · one of six shortest paths':dim+'D · '+(1<<dim)+' addresses · shells '+radii.map(r=>r+'×').join(', '));
}
const CS='archive/cs-lattices-and-bypasses/',SEFER='archive/sefer-raziel-and-charakteres/';
const study=(id,title,group,period,source,details,draw)=>({id,title,group,period,source,details,draw});
const cs=(file,title,period,details,draw)=>study(file.replaceAll('_','-'),title,'Lattice studies',period,CS+file+'.html',details,draw);
export const studies=[
 cs('rgb_hsl_pillar','RGB / grayscale pillar',32,'Three binary places name the eight corners of a color cube. Tilting the dark–white diagonal upright aligns the remaining six corners into two parity triangles and an equatorial color wheel.',rgbDraw),
 ...colorViews.map(view=>({...study(view.id,view.title,'Lattice studies',8,CS+'rgb_hsl_pillar.html',view.details||'Each turn lights the next three-bit corner from this set sightline; drag to turn the cube freely.',a=>rgbDraw(a,view)),planar:true,...(view.ask?{onClick:answerColor,wordAt:turn=>{const n=asking.at!==null?asking.at:((turn%8)+8)%8;return word(n)+word(7-n)}}:{})})),
 {...cs('morton_vs_pyramids','Morton path / parity tetrahedra',9,'Connect the same eight three-bit words in counting order at left and by two-bit parity diagonals at right; on the ninth state, the finished cell shrinks into one corner of the next scale.',morton),planar:true,previewTurn:7},
 ...treeCompareViews.map(v=>({...study(v.id,v.title,'Lattice studies',40,CS+'binary_vs_tree.html','Set one {0,1}³ cube beside two stacked cubes with lower body center, pendant carry stem, and twenty-two paths, seen from the '+v.tag+' sightline.',a=>treeCompare(a,v)),planar:true,previewTurn:5})),
 {...study('mother-line-tree',"Mother's line · Root to today",'Lattice studies',21,'https://pmc.ncbi.nlm.nih.gov/articles/PMC3322232/',"The mitochondrial tree branches down from its root mother at the top, one split per turn and oldest first, each living line reaching the rim of today. Height is time, from Behar et al. 2012, Table S5; blue lines stay in Africa, amber leave it, green are the five lines that reached the Americas (their dates are the whole haplogroup's).",motherLine),previewTurn:20},
 {...study('mother-line-tree-2d',"Mother's line · Flat",'Lattice studies',21,'https://pmc.ncbi.nlm.nih.gov/articles/PMC3322232/',"The same mitochondrial tree laid flat as a family tree: the root mother at the top, one split per turn and oldest first, each branch stepping across and then down to the line of today; Africa at left. Behar et al. 2012, Table S5.",a=>lineTree(a,MOTHER,true)),planar:true,previewTurn:20},
 {...study('father-line-tree',"Father's line · Root to today",'Lattice studies',38,'https://www.yfull.com/tree/',"The Y-chromosome tree branches down from its root father at the top, one split per turn and oldest first, each living line reaching the rim of today. Height is time, from YFull's YTree (each split's TMRCA); blue lines stay in Africa, amber leave it, green is Q, the line that reached the Americas.",a=>lineTree(a,FATHER,false)),previewTurn:37},
 {...study('father-line-tree-2d',"Father's line · Flat",'Lattice studies',38,'https://www.yfull.com/tree/',"The same Y-chromosome tree laid flat as a family tree: the root father at the top, one split per turn and oldest first, each branch stepping across and then down to the line of today. Dates from YFull's YTree.",a=>lineTree(a,FATHER,true)),planar:true,previewTurn:37},
 {...study('both-lines-tree',"Both lines · One clock",'Lattice studies',59,'https://pmc.ncbi.nlm.nih.gov/articles/PMC3322232/',"The mother's tree at left and the father's at right on one clock, each split taking its turn by age across both trees, oldest first. The father's root is the older, so his cone begins higher. Mitochondrial dates from Behar et al. 2012, Table S5; Y-chromosome dates from YFull's YTree.",a=>bothLines(a,false)),previewTurn:58},
 {...study('both-lines-tree-2d',"Both lines · Flat",'Lattice studies',59,'https://www.yfull.com/tree/',"Both family trees laid flat on one clock, mother at left and father at right, each split taking its turn by age across both, oldest first. Behar et al. 2012, Table S5, and YFull's YTree.",a=>bothLines(a,true)),planar:true,previewTurn:58},
 {...study('one-tree-both-lines',"One tree · Mother and father",'Lattice studies',59,'https://www.yfull.com/tree/',"One people as the trunk, rising through time. The root father branches from it 235,900 years ago and the root mother 176,700 years ago: two people in one population, never a couple. Africa sits by the trunk and each line reaches outward to the Americas, the mother's to the left and the father's to the right; the dashed line joins the mother and the father of everyone outside Africa, about 68,000 years ago. Tap any dot to read its fork: when, from what, into what, and where its lines live today. Behar et al. 2012, Table S5, and YFull's YTree; where-today notes are a general reading.",organicLines),planar:true,onClick:orgTap,previewTurn:58},
 {...study('one-tree-100k',"One tree · The last 100,000 years",'Lattice studies',47,'https://www.yfull.com/tree/',"A closeup of the one tree on the last 100,000 years: every split in that window grows one per turn, oldest first, across both lines. Branches older than the window enter from its foot. The mother's line reaches left and the father's right, Africa by the centre and the Americas at both edges. Every fork is named; tap any dot to read it. Behar et al. 2012, Table S5, and YFull's YTree; where-today notes are a general reading.",organic100),planar:true,onClick:orgTap,previewTurn:46},
 {...study('one-tree-ranges',"One tree · Straight, with ranges",'Lattice studies',59,'https://www.yfull.com/tree/',"The one tree drawn closer to its data. Each branch is a straight line, because the sideways direction means nothing; only height, time, is measured. Each fork is drawn as its likely range, an upright bar, not a point: for the mother's line the estimate ± 1.96 standard deviations from Behar et al. 2012, Table S5 (about 95%); for the father's line the 95% interval from YFull's YTree. Where bars overlap, the order of those splits is not known. Tap any fork to read it.",organicTrue),planar:true,onClick:orgTap,previewTurn:58},
 {...study('one-tree-ranges-100k',"One tree · Straight, with ranges, last 100,000 years",'Lattice studies',47,'https://www.yfull.com/tree/',"The last 100,000 years of the one tree, straight and with each fork drawn as its likely range: the mother's from Behar et al. 2012, Table S5 (estimate ± 1.96 standard deviations), the father's from YFull's 95% intervals. The crowd of father's splits near 45,000 years shows as overlapping bars: their order is not settled by the dates. Tap any fork to read it.",organicTrue100),planar:true,onClick:orgTap,previewTurn:46},
 {...study('one-tree-pinned',"One tree · Ranges narrowed by what must be true",'Lattice studies',59,'https://www.yfull.com/tree/',"The straight one tree with each range narrowed by hard facts alone. A fork must be older than every fork under it and younger than the one above it, and older than anyone dated on a line below it. Each source range (Behar et al. 2012 for the mother, YFull's 95% for the father) stays as a faint line; the bar is what the facts leave, and the crossbar is the source's best guess held inside it. Pale marks are dated ancient people found on the tree: Ust'-Ishim (about 45,000 years), Oase 1, Tianyuan, the Mal'ta boy and Anzick-1, each from Wikipedia and the paper abstracts, read December 14, 2026. Tap any fork or person to read it.",organicPin),planar:true,onClick:orgTap,previewTurn:58},
 {...study('one-tree-pinned-100k',"One tree · Ranges narrowed by what must be true, last 100,000 years",'Lattice studies',47,'https://www.yfull.com/tree/',"The last 100,000 years of the narrowed one tree, where the dated ancient people sit. Ust'-Ishim and Oase 1 hang from the father's K2 fork, so it must be older than 45,000 years give or take their dating; Ust'-Ishim and Tianyuan hang from the mother's R line. Behar puts L3 and L4 older than their own parent L3'4, which cannot be, so the three are drawn together at their weighted middle. Tap any fork or person to read it.",organicPin100),planar:true,onClick:orgTap,previewTurn:46},
 {...study('one-tree-braided-stem',"One tree · On a braided stem",'Lattice studies',14,'https://pmc.ncbi.nlm.nih.gov/articles/PMC10208968/',"An alt of the one tree with its trunk opened up. The one tree's trunk is one people; Ragsdale et al. 2023 find instead two or more peoples, weakly apart, trading people for hundreds of thousands of years. Shown is their best-fitting model: stems 1 and 2 part 1,692,000 years ago and wind about each other while a few people a generation cross; stem 1 breaks into 1S and 1E 479,000 years ago and the three strands keep apart until they merge, 119,000 years ago into the Nama's forebears and 98,000 years ago into the forebears of western and eastern Africans and of everyone outside Africa. The root father and root mother of the two line trees each lived on one of the strands, inside the pale ring; the trees alone cannot say which. Their other good model parts the stems 1,223,000 years ago and keeps them trading until about 135,000. Time runs up to today on a square-root scale; drag to turn it. Dates from the paper's Table 1; the Neanderthals' end near 40,000 years ago is from memory.",braidedStem),view:[.35,.22],previewTurn:13},
 {...study('one-tree-continuous-stem',"One tree · On a braided stem, continuous migration",'Lattice studies',12,'https://pmc.ncbi.nlm.nih.gov/articles/PMC10208968/',"An alt of the braided stem, drawn from the other good model in Ragsdale et al. 2023, which fits a little less well than the merger model. Stems 1 and 2 part 1,223,000 years ago and wind about each other while about one in 16,000 of each generation crosses, until about 134,000 years ago. Then stem 1 alone parts into the Nama's forebears and everyone else's, and stem 2 never merges: it stays apart and keeps trading with them until 5,000 years ago, most with the Mende of western Africa. So where the merger model has strands that keep apart and then fuse, this one has strands that never fuse and never stop trading. A line sampled today from the Nama, the Mende or the Gumuz was in stem 2 135,000 years ago with odds of about 1 in 7, 1 in 5 and 1 in 8. The root father and root mother each lived on one of the two stems, inside the pale ring. Time runs up to today on a square-root scale; drag to turn it. Dates and rates from the paper's Table 1 and text; the Neanderthal line is drawn from stem 1 as in the merger figure, which the paper's text does not say for this model, and their end near 40,000 years ago is from memory.",continuousStem),view:[.35,.22],previewTurn:11},
 {...study('migration-globe',"One tree · The migration on the globe",'Lattice studies',22,'https://en.wikipedia.org/wiki/Early_human_migrations',"An alt of the braided stem, its strands set down on the Earth. The globe draws itself in, then one dated place lights per turn, oldest first, from Jebel Irhoud (about 315,000 years ago) to Anzick in Montana (about 12,900), each joined by an arc to the nearest place already lit, and the globe turns to face it. The joins are a drawing rule, not the paths walked: nobody knows those. Two turns tie it to the other figures: the merger model's three strands, which Ragsdale et al. 2023 tentatively place in southern, eastern and western or central Africa, and the line trees' out of Africa, L3 and CT, both in Africa about 68,000 years ago; where those circles sit is drawn by me. Blue stays in Africa, amber leaves it, green reaches the Americas. Misliya and Skhul–Qafzeh are early waves; most people outside Africa today trace to the later one. Places and dates from each site's Wikipedia page, read December 15, 2026; several dates are questioned there, and the captions say which. The coasts are today's (Natural Earth 1:110m); in the Ice Age the sea was lower and Beringia was land. Drag to turn it.",migrationGlobe),view:[.0,.3],previewTurn:21},
 {...study('migration-globe-ice-age',"One tree · The migration on the globe, Ice Age coasts",'Lattice studies',22,'https://doi.org/10.21942/uva.20029220.v1',"An alt of the migration on the globe with the sea let down: the pale coast is the land 21,000 years ago, at the Last Glacial Maximum, when Siberia and Alaska were one land (Beringia), Britain was joined to Europe, Sumatra, Java and Borneo were joined to Asia (Sunda), and Australia was joined to New Guinea (Sahul). Today's coast is the thinner line beneath. The coast is traced from De Groeve et al. 2022, \"Shelf sea extent rasters (SLW140 2021)\" (CC BY 4.0), the map for 21,000 years ago, from the copy in the Human Population Atlas; it is the sea's low point, and at the other dates shown the sea stood somewhere between it and today. The ice sheets are not drawn. Everything else as in the first globe: 19 dated places from each site's Wikipedia page, each joined to the nearest one lit before it, a drawing rule and not the paths walked. Drag to turn it.",a=>migrationGlobe(a,true)),view:[.0,.3],previewTurn:21},
 {...study('migration-globe-layers',"One tree · The migration on the globe, with layers",'Lattice studies',22,'https://github.com/jdc4444/geometry-of-nothing/tree/main/archive/axis-mundi-wind-migration',"The two migration globes combined: this figure's 19 dated places, from Jebel Irhoud to Anzick, on the Axis Mundi wind–sea–temperature globe's layers. The row at the top switches each layer on and off: the places; the coast of the time, which follows the clock through that globe's eight epochs (120,000, 70,000, 45,000, 21,000, 15,000, 11,000 and 6,000 years ago, and today), each at its own sea level; today's coast; the ice sheets; that globe's walking and sea-crossing corridors, which are its route hypotheses; and its July wind and ocean currents, which it calls a modelled simulation, not measurements. Where the epoch changes, the old coast draws out as the new one draws in. Places before 120,000 years show the 120,000-year coast, the oldest it draws. Checked here: its sea levels sit within Spratt & Lisiecki 2016's range, and its coasts at 21,000 and 70,000 years match De Groeve et al. 2022 and GEBCO's depths. Places and dates from each site's Wikipedia page; the joins are a drawing rule, not the paths walked. Drag to turn the globe; the switches stay put.",globeLayers),objectOrbit:true,onClick:globeLayersTap,view:[.0,.3],previewTurn:21},
 {...study('migration-globe-count',"One tree · The migration on the globe, one to nine billion",'Lattice studies',28,'https://population.un.org/wpp/',"An alt of the globe with layers that counts people. It plays the same 19 dated places, from the first dot at Jebel Irhoud, then six counted years: 1820 (1,042,017,000) and 1900 (1,546,571,000) from the Maddison Project 2023, and 1950, 2000 and 2023 (8,091,734,930) from the UN's World Population Prospects 2024, with its medium projection for 2037, the first year past nine billion, marked as a projection. One dot stands for ten million people, lit where people live today (the Axis Mundi globe's 2020 dots); each year's dots hold the year before's and grow from them. Before 1820 nothing here counts heads: the record gives places, not numbers, and the open dots on those turns are where the Axis Mundi model puts people. The people switch is first in the row; the rest are as in the globe with layers.",a=>globeLayers(a,true)),objectOrbit:true,onClick:globeCountTap,view:[.0,.3],previewTurn:27},
 {...study('world-count-generations',"One to nine billion · Counted by generations",'Lattice studies',46,'https://www.census.gov/data/tables/time-series/demo/international-programs/historical-est-worldpop.html',"The world's people from the oldest headcount anyone gives to the UN's nine billion, on a log clock across and a log count up. Each anchor is a published range: about 200,000 years ago, 100,000 to 300,000 people (Wikipedia, citing its sources); from 10,000 BC to 1940, the low and high of the US Census Bureau's summary of published estimates; from 1950, UN World Population Prospects 2024, to its medium projection of nine billion in 2037. Between anchors the count steps one generation at a time, 26.9 years each (Wang et al. 2023, the human mean over 250,000 years), every generation the last times a fixed multiplier, (next ÷ last) to the power of one over the generations between; the caption gives it. The long first stretch, from 200,000 years ago to 10,000 BC, is 6,988 generations at about ×1.0004 each, because no count stands between; the record there is places, not numbers. About 7,435 generations in all. The Toba bottleneck about 70,000 years ago, 1,000 to 10,000 people, is proposed by some and contested; it is marked, not counted.",worldCount),planar:true,previewTurn:45},
 {...study('population-globe',"One to nine billion · The population on the globe",'Lattice studies',30,'https://www.rug.nl/ggdc/historicaldevelopment/maddison/',"The count by generations spread over the Earth: 29 slices from 200,000 years ago to 2023, each 1,000 dots, each dot a thousandth of the people then, travelling from one slice's places to the next. How many: the published ranges (Wikipedia's deep estimate, the US Census Bureau's summary of estimates, UN WPP 2024). Where, before 1 CE: 19 dated places and 250,392 calibrated radiocarbon dates (p3k14c and the atlas's regional sets) decide where people had reached over that era's ice-free land, how busy each place's record is between 50,000 and 8,000 years ago, and today's people serve as the prior. Where, from 1 CE to 1950: the Maddison Project 2023's country figures, each spread inside its borders by today's people, with the rest of the world's total over the countries it does not list. The coast is the Axis Mundi globe's coast of the time. Known weak spots: Europe about 45,000 years ago is heavy, because its dated record is dense and includes Neanderthal sites; the Americas before 1492 rest on Maddison's three American countries and a remainder.",populationGlobe),view:[.0,.3],onClick:populationGlobeTap,previewTurn:29},
 {...study('bottleneck-study',"One to nine billion · The bottleneck study",'Lattice studies',13,'https://doi.org/10.1126/science.abq7487',"Every proposed squeeze on human numbers in one view, on a log clock from 1.5 million years ago and a log size from ten to a billion. Each event is a box of its years and sizes. Blue is an effective size, a genetic measure of variety that runs far below the headcount (in wild animals often a tenth of it or less); amber is a headcount; grey is a hypothesis. Solid lines are accepted, dashed debated, dotted largely rejected. Behind them, faint, is the world headcount from the count by generations. The events: an ancestral size before 1.2 million years ago; the Hu et al. 2023 bottleneck of about 1,280 between 930,000 and 813,000 years ago, which three 2025 tests do not reproduce; early Homo sapiens; the African dip; Toba, largely rejected; the founders who left Africa, accepted; Aurignacian and Ice Age Europe; the founders of the Americas; the Y-chromosome squeeze of 8,000 to 4,000 years ago, in father lines only; the Black Death; and the Americas after 1492. From a survey of the papers with a read status for each, December 15, 2026.",bottleneckStudy),planar:true,previewTurn:12},
 {...study('one-tree-in-out',"One tree · In and out",'Lattice studies',12,'https://www.yfull.com/tree/',"The whole tree, going in and out of time: playing, the window eases from 300,000 years down to the last 100,000 and back. Tap a dot to read its fork; tap elsewhere to hold the view in or out, again to turn it, and again to let it play. Behar et al. 2012, Table S5, and YFull's YTree.",organicZoom),planar:true,onClick:organicZoomTap,previewTurn:7},
 {...study('line-inheritance',"Mother's line, father's line · Who passes what",'Lattice studies',9,'https://pmc.ncbi.nlm.nih.gov/articles/PMC3322232/',"You, your parents, and your ancestors back five generations to thirty-two. Mitochondria come down only through mothers and the Y chromosome only from father to son, so the mother's line is one thread, your mother's mother's mother, and the father's line another, the father's father's father; the two trees follow just these threads back through thousands of generations.",lineInheritance),planar:true,previewTurn:8},
 {...study('one-tree-and-you',"One tree and you · Two threads",'Lattice studies',11,'https://www.yfull.com/tree/',"The fan of your ancestors and the two deep trees in one figure. You sit at the bottom point and your ancestors double upward for five generations; above them the mother's and father's trees hang from their roots, today along their foot. Your mother's thread leaves the fan's left edge and climbs to the root mother, your father's the right edge to the root father. Tap a living line to make it yours; tap a fork to read it. Behar et al. 2012, Table S5, and YFull's YTree.",oneTreeFan),planar:true,onClick:oneTreeFanTap,previewTurn:10},
 {...study('one-tree-many-leaves',"One tree · Many leaves",'Lattice studies',6,'https://www.yfull.com/tree/',"Five people under the same today line, each a leaf: a fan of ancestors back four generations. Neighbours are first cousins, so their fans share a grandparent couple and everyone above it, and overlap by half. Each leaf's mother thread climbs to its own twig on the mother's tree and its father thread to the father's, and the twigs join at the forks: a fork is where the threads of leaves meet. Tap a fork to read it. Behar et al. 2012, Table S5, and YFull's YTree.",manyLeaves),planar:true,onClick:orgTap,previewTurn:5},
 {...cs('bcc_1_sampling','BCC sampling · Reciprocal spheres',16,'Adding one body center to an eight-corner cube changes reciprocal-space packing from simple cubic spheres (52.36%) to twelve-neighbor face-centered spheres (74.05%).',a=>sampling(a)),planar:true,previewTurn:2},
 {...study('bcc-real-voxels','BCC sampling · Body center','Lattice studies',8,CS+'bcc_1_sampling.html','Compare an eight-corner simple cubic cell with a nine-point body-centered cell whose center bonds equally to all eight corners.',a=>sampling(a,true)),planar:true,previewTurn:3},
 cs('bcc_2_clear','One saddle cell',4,'Four alternating corner signs leave a square ambiguous across its diagonals; adding a fifth sample at the center decides whether the contour bridges or parts.',saddle),
 cs('bcc_2_meshing','Four cells / circle contour',16,'Trace a breathing circle across four square cells: splitting each cell by one diagonal skews the rim, while routing four triangles through the cell center keeps symmetry.',meshing),
 {...cs('bcc_3_multigrid','BCC multigrid · Checkerboard',16,'Even and odd parity tetrahedra ring in opposite sign across a cube; adding the body center couples both halves and damps the checkerboard mode.',a=>multigrid(a)),planar:true,previewTurn:2},
 {...study('bcc-multigrid-prolongation','BCC multigrid · 8 → 1 → 8','Lattice studies',8,CS+'bcc_3_multigrid.html','Eight cube corners gather inward to one body center (8 → 1) and spread back out to the eight corners (1 → 8).',a=>multigrid(a,true)),planar:true,previewTurn:3},
 cs('mc33_decider','Bilinear saddle / decider',16,'Four alternating corner weights define a bilinear saddle across the square; the sign at the exact center decides whether opposite edges bridge, pinch, or part.',decider),
 cs('dual_contouring','Wall crossings / dual contouring',8,'Where two planes meet at a sharp crease, edge crossings alone round the corner; solving normals inside each cell restores the apex.',contour),
 cs('bypass_1_silicon','Square and simplex weights',64,'Compare bilinear weights on a square with barycentric weights on a simplex triangle, then step to their Perlin and simplex fields.',silicon),
 cs('bypass_2_adaptive','Sparse grid, splats, and sampling',24,'Divide space only near a curved boundary: compare a uniform grid with a sparse quadtree, eleven tangent ellipses, and boundary-weighted points. An illustrative sampling plate rather than scanner reconstruction.',adaptive),
 ...[['tree_lightning_flash','Lightning flash',20,'One point descends and ascends the ten stations in lightning order while the twenty-two paths hold the frame.',flash],
 ['tree_vs_numogram','Tree and decimal zones',10,'Set the ten-station tree beside decimal zones paired by sums to nine, their difference currents, and triangular gates.',numogram],
 ['angelic_script_guide','Ringed letters · Charaktêres',24,'Draw Shaddai, YHWH, and four ringed charaktêres from Sefer Raziel in four steps: points, skeleton strokes, terminal rings, and flanking seals.',letters]].map(([f,title,n,desc,draw])=>study(f.replaceAll('_','-'),title,'Sefer studies',n,SEFER+f+'.html',desc,draw)),
 ...[['double-blind','blind','T4 · Six shortest paths',10],['minimal-10','ten','Ten-line rule · Shell handoff',26],['minimal-16','sixteen','Sixteen-line rule · Dimensional lift',22]].map(([dir,key,title,pt])=>({...study('rosetta-'+dir,title,'Rosetta geometry',key==='blind'?24:32,'archive/rosetta-'+dir+'/index.html','Concentric 1×, 2×, and 4× parity cubes circumscribed by spheres, built from the written Rosetta specification across shortest paths and shell carries.',a=>rosetta(a,key)),previewTurn:pt}))
];

