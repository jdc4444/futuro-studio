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
function caption(a,s){if(a.flag('labels'))a.caption(s)}
function gray(v){const c=Math.round(Math.max(0,Math.min(1,v))*255);return 'rgb('+c+','+c+','+c+')'}
function hexMix(c,d,t){const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));return 'rgb('+mix(rgb(c),rgb(d),t).map(Math.round).join(',')+')'}
function band(a,p,q,c,d,w){for(let i=0;i<12;i++)a.line(mix(p,q,i/12),mix(p,q,(i+1)/12),hexMix(c,d,(i+.5)/12),w)}
const colorViews=[
  {id:'tilted-grayscale-pillar',title:'Tilted Grayscale Pillar',tilt:1,yaw:-.38,pitch:.24},
  {id:'top-down-color-wheel',title:'Top-Down Color Wheel',tilt:1,yaw:0,pitch:Math.PI/2},
  {id:'untilt-rgb-cube',title:'Untilt RGB Cube',tilt:0,yaw:-.55,pitch:.42}
];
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
  a.dot(O,3.7,'#808080');pts.forEach((p,i)=>a.dot(p,i===a.turn%8?7:5,NODES[i].hex));
  caption(a,word(a.turn%8)+' · '+NODES[a.turn%8].name+' · '+(view?view.title:wheel>.9?'wheel':tilt>.8?'grayscale pillar':'RGB cube'));
}
function morton(a){
  const n=a.turn%9,blend=n===8?Math.min(1,a.phase*2):0;
  for(let side=0;side<2;side++){
    const pts=cube.slice(0,Math.min(8,n+1)).map(p=>panel(side,p.map(x=>x*(1-.72*blend)-.62*blend),.37));
    side?graph(a,pts,2,warm,1.6):path(a,pts,cool,2);
    pts.forEach((p,i)=>a.dot(p,3.2,side?(pop(i)%2?warm:cool):null));
    if(n===8){const parent=cube.map(p=>panel(side,p,.37));graph(a,parent,1,faint,.8);a.dot(parent[1],6)}
  }
  caption(a,n===8?'1000 · carry to the parent cell':'Morton path / parity tetrahedra · '+word(n));
}
const t3=[[0,0,2],[1,0,2],[0,1,2],[1,0,1],[0,1,1],[.5,.5,.5],[1,0,0],[0,1,0],[1,1,0],[1,1,-.82]];
const paths=[[1,2],[1,3],[1,6],[2,3],[2,4],[2,6],[3,5],[3,6],[4,5],[4,6],[4,7],[5,6],[5,8],[6,7],[6,8],[6,9],[7,8],[7,9],[7,10],[8,9],[8,10],[9,10]];
const names=['Keter','Chokhmah','Binah','Chesed','Gevurah','Tiferet','Netzach','Hod','Yesod','Malkhut'];
function treeCompare(a){
  const verts=cube.map(p=>panel(0,p,.39));graph(a,verts,1,faint);graph(a,verts,2,cool,.8);verts.forEach((p,i)=>a.dot(p,3+(i===a.turn%8?2:0)));
  const pts=t3.map(([i,j,k])=>panel(1,[i-.5,k-.78,j-.5],.59));
  paths.forEach(([i,j])=>a.line(pts[i-1],pts[j-1],faint));pts.forEach((p,i)=>a.dot(p,i===a.turn%10?6:3,i===5?warm:null));
  caption(a,word(a.turn%8)+' · '+names[a.turn%10]);
}
function sampling(a){
  const space=a.turn%16>=8;
  for(let side=0;side<2;side++){
    const raw=cube.concat(side?(space?[O]:axes):[]);
    const pts=raw.map(p=>panel(side,p,.34));graph(a,pts.slice(0,8),1,faint,.6);
    pts.forEach((p,i)=>{a.dot(p,space?3:2.4,i>=8?warm:null);if(!space)a.ring(p,.34/(side?Math.SQRT2:1),i>=8?warm:faint,.8)});
  }
  caption(a,space?'Real space · simple cubic / body-centered cubic':'Reciprocal space · simple cubic / face-centered cubic');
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
function multigrid(a){
 const mode=a.turn%16>=8,dt=a.t%8;
 for(let side=0;side<2;side++){
   const amp=Math.sin(dt*4.5)*(side?Math.exp(-dt*1.15):1);
   const pts=cube.map((p,i)=>panel(side,[p[0],p[1]+(mode?0:(pop(i)%2?-1:1)*amp*.24),p[2]],.34));
   graph(a,pts,1,faint,.6);graph(a,pts,2,side?warm:cool,1);const c=panel(side,O);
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
 const dim=variant==='blind'?3:Math.min(3,Math.floor((a.turn%32)/4)),shell=Math.min(2,Math.floor(a.turn/8));
 const k=(variant==='sixteen'&&a.flag('camera'))?(.77/2**shell):.65;
 const pts=range(1<<dim).map(i=>cube[i].map((v,j)=>j<dim?k*v:0));graph(a,pts);pts.forEach((p,i)=>a.dot(p,i===a.turn%pts.length?5:2.8));
 if(dim===3){
   graph(a,pts,2,cool,.8);
   const core=axes.map(v=>scale(v,k));
   core.forEach((v,i)=>{a.dot(v,2.7,warm);for(let j=0;j<i;j++)if((i>>1)!==(j>>1))a.line(v,core[j],warm,.7)});
   const radii=variant==='ten'?[1,2,4]:range(shell+1).map(n=>2**n);
   if(variant==='ten'&&a.turn%32>=24){radii.forEach(s=>graph(a,cube.map(v=>scale(v,.23*s)),1,faint,.7))}
   else radii.forEach(s=>a.ring(O,k*s*Math.sqrt(3),faint,.7));
   if(variant==='blind'){let address=0;const visit=[pts[0]];
     for(const mask of orders[Math.floor(a.turn/4)%6]){address|=mask;visit.push(pts[address])}
     path(a,visit,green,2);
   }
 }
 caption(a,variant==='blind'?'T4 · one of six shortest paths':dim+'D · '+(1<<dim)+' addresses');
}
const CS='archive/cs-lattices-and-bypasses/',SEFER='archive/sefer-raziel-and-charakteres/';
const study=(id,title,group,period,source,details,draw)=>({id,title,group,period,source,details,draw});
const cs=(file,title,period,details,draw)=>study(file.replaceAll('_','-'),title,'Lattice studies',period,CS+file+'.html',details,draw);
// The row index is a line identity in hexagram 41, ordered top to bottom.
// Turning the figure over keeps each bit and sends row i to row 5-i.
const decreaseLines = [1,0,0,0,1,1];
const reversalColors = ['#e4aa71','#83bad9'];
const treePoint = treeXY.map(([x,y]) => [.67 + .76*x,.76*y,0]);
const reversalGray = 'rgba(127,127,127,.29)';
function decreaseIncrease(a) {
  const time = a.t % 8;
  const returning = time >= 4;
  const leg = returning ? time-4 : time;
  const fraction = Math.max(0,Math.min(1,(leg-.45)/3.1));
  const eased = fraction*fraction*(3-2*fraction);
  const progress = returning ? 1-eased : eased;
  const angle = Math.PI*progress;
  const cos = Math.cos(angle), sin = Math.sin(angle);
  const radius = Math.max(1.4,Math.min(6,a.scale*.024));
  const hexPoint = (x,y) => [-.68+x*cos-y*sin, x*sin+y*cos, .01];
  const at41 = progress===0, at42 = progress===1;

  // Both panels use the same indexed bits. Tree coordinates follow the named
  // positions in Crowley's later trigram table. No paths are inferred from it.
  paths.forEach(([i,j])=>a.line(treePoint[i-1],treePoint[j-1],reversalGray,.8));
  treePoint.forEach(p=>a.dot(p,Math.max(1.2,radius*.45),reversalGray));
  const named = [[3,'Chesed'],[4,'Gevurah'],[6,'Netzach'],[7,'Hod']];
  for(const [i,name] of named){
    const [x,y]=treePoint[i];
    a.label([x,y-.12,.02],name);
  }
  if(a.flag('trails')){
    // Compare the same reading slot before and after the turn.
    for(const [from,to] of [[6,7],[3,4]]){
      const p=treePoint[from], q=treePoint[to];
      a.line(p,q,'rgba(127,127,127,.55)',1.3);
    }
  }
  decreaseLines.forEach((bit,i)=>{
    const group=Math.floor(i/3), j=i%3;
    const row=(2.5-i)*.165+(group===0?.026:-.026);
    const col=reversalColors[group];
    const stroke=(x1,x2)=>a.line(hexPoint(x1,row),hexPoint(x2,row),col,2);
    if(bit) stroke(-.245,.245);
    else {stroke(-.245,-.06);stroke(.06,.245)}
    a.dot(hexPoint(-.33,row),radius,col,Boolean(bit));

    // Mountain (upper) reverses into Thunder (lower); Lake (lower)
    // reverses into Wind (upper). Separate the paths at their crossing.
    const from=treePoint[group===0?6:3], to=treePoint[group===0?4:7];
    const side=group===0?1:-1;
    const x=from[0]+(to[0]-from[0])*progress+side*.18*sin;
    const y=from[1]+(to[1]-from[1])*progress;
    const offset=(j-1)*.088;
    a.dot([x+offset*cos,y+offset*sin,.02],radius,col,Boolean(bit));
  });
  a.label([-.68,.85,0],at41?'41 · Decrease':at42?'42 · Increase':returning?'42 → 41':'41 → 42');
  a.label([.67,.85,0],'Tree · Aleister Crowley');
  const word = at41 ? '100 011' : at42 ? '110 001' : '';
  if(word) a.label([-.68,-.69,0],word);
  a.caption(at41?'Mountain over Lake':at42?'Wind over Thunder':returning?'Wind → Lake · Thunder → Mountain':'Mountain → Thunder · Lake → Wind');
}

export const studies=[
  {
    id:'decrease-increase-crowley', title:'41 ⇄ 42 · Decrease and Increase',group:'I Ching and Hermetic Qabalah',
    period:8,turnMs:1050,draw:decreaseIncrease,
    source:'The Chinese Cosmos · Aleister Crowley', sourceUrl:'https://hermetic.net/crowley/magick-without-tears/mwt_65',
    details:'Hexagram 41 reads 100 011 from top to bottom. Reversing its six lines gives 110 001, hexagram 42. Aleister Crowley’s later diagram The Chinese Cosmos supplies the trigram placements. Reading the same slots, the upper changes from Netzach to Hod and the lower from Chesed to Gevurah. Following the dots themselves, Mountain at Netzach turns into Thunder at Gevurah, and Lake at Chesed turns into Wind at Hod. The colors track those two original groups. The motion is this gallery’s interpretation.',
  },
 cs('rgb_hsl_pillar','RGB / grayscale pillar',32,'RGB bits select the original Carbon palette. A rigid Rodrigues rotation tilts the cube onto its black–white body diagonal. The equatorial wheel, triangle faces, midpoint and grayscale gradient are drawing layers. The six extra tetrahedral ribs use Trails.',rgbDraw),
 ...colorViews.map(view=>({...study(view.id,view.title,'Lattice studies',8,CS+'rgb_hsl_pillar.html','Original Carbon camera preset. Each turn highlights the next RGB address. Drag to orbit from this view.',a=>rgbDraw(a,view)),planar:true})),
 cs('morton_vs_pyramids','Morton path / parity tetrahedra',9,'The same eight words connect in visitation order on the left and at Hamming distance two on the right. The ninth address starts the next octree cell. The contraction uses the source scale and offset.',morton),
 cs('binary_vs_tree','Binary cube / Tree of Life',40,'Three bits describe eight cube corners. The second construction adds another cell, a center, a stem and the archived 22 path connections. The historical diagram is an interpretive overlay.',treeCompare),
 cs('bcc_1_sampling','Cubic / body-centered sampling',16,'The frame compares the point sets in real space and their reciprocal packings. FCC uses six face centers. Packing is represented by equal world-radius outlines. The frequency/real switch follows the counter.',sampling),
 cs('bcc_2_clear','One saddle cell',4,'Two diagonals resolve the same four alternating signs differently. On the right a measured fifth sign chooses the connection. The low bits select the diagonal and center sign.',saddle),
 cs('bcc_2_meshing','Four cells / circle contour',16,'Marching triangles linearly interpolates the circular field on a 2 × 2 grid. The two panels compare a shared diagonal with four center-routed triangles per cell. Radius is a periodic inspection parameter.',meshing),
 cs('bcc_3_multigrid','Checkerboard / multigrid',16,'Two parity groups oscillate with opposite signs. The reference damping curve is compared with its undamped counterpart, followed by restriction to the center and prolongation to eight corners.',multigrid),
 cs('mc33_decider','Bilinear saddle / decider',16,'Four alternating measurements define a bilinear field. The cell is symmetric here, so its center sign resolves which edges meet. Field examples repeat on the counter.',decider),
 cs('dual_contouring','Wall crossings / dual contouring',8,'Two planes meet at 16 degrees of rotation about the archived apex. Edge samples are compared to cell-owned positions from either an averaged surface net or a regularized 2D QEF.',contour),
 cs('bypass_1_silicon','Interpolation / simplex noise',64,'The source uses two-dimensional cross sections for the hardware and simplex footprints. The counter samples a grid of probes or compares the original Perlin and simplex fields.',silicon),
 cs('bypass_2_adaptive','Sparse grid / splats / sampling',24,'The source C-ring drives recursive quadtree subdivision and eleven tangent-aligned splats. The MRI stage illustrates two sampling masks; it does not reconstruct scanner data.',adaptive),
 ...[['tree_lightning_flash','Lightning flash',20,'Ten sephirot and 22 paths. A moving point descends and then ascends the archived diagram. Paths and the retained flash are independent display layers.',flash],
 ['tree_vs_numogram','Tree / decimal numogram',10,'The ten-node diagram is compared with five nine-sum pairs, their difference currents and triangular-number gates. The turn selects the highlighted node.',numogram],
 ['angelic_script_guide','Ring letters / charaktêres',24,'The archive supplies skeleton strokes, ring endpoints and flanking seals for Shaddai, YHWH and four nonverbal signs. The caption supplies the conventional spelling. The kernel sequences the drawing stages.',letters]].map(([f,title,n,desc,draw])=>study(f.replaceAll('_','-'),title,'Sefer studies',n,SEFER+f+'.html',desc,draw)),
 ...[['double-blind','blind','T4 geometry / six shortest paths'],['minimal-10','ten','Ten-entry basis / shell handoff'],['minimal-16','sixteen','Sixteen-entry basis / dimensional lift']].map(([dir,key,title])=>study('rosetta-'+dir,title,'Rosetta geometry',key==='blind'?24:32,'archive/rosetta-'+dir+'/index.html','Live geometry port of the archived runner. The clock selects the dimensional or shortest-path view; the original lexicon, compiler tests and inspection tables are separate research interfaces.',a=>rosetta(a,key)))
];

