/* PearlCamera: a rotation-only screen frame. No DOM, projection, or clock. */
(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.PearlCamera = api;
})(globalThis, function () {
  'use strict';
  const DURATION = 0.6;
  const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
  const norm = a => Math.hypot(...a);
  const unit = a => { const n = norm(a); return a.map(x => x / n); };
  // Quaternions are [w,x,y,z], acting actively on world vectors.
  function mul(a, b) {
    const [w,x,y,z] = a, [W,X,Y,Z] = b;
    return [w*W-x*X-y*Y-z*Z, w*X+x*W+y*Z-z*Y,
      w*Y-x*Z+y*W+z*X, w*Z+x*Y-y*X+z*W];
  }
  function rotationVector(x, y, z) {
    const angle = Math.hypot(x,y,z);
    if (!Number.isFinite(angle)) throw new RangeError('rotation magnitude must be finite');
    if (!angle) return [1,0,0,0];
    const s = Math.sin(angle/2)/angle;
    return [Math.cos(angle/2),x*s,y*s,z*s];
  }
  function finite(n, name) {
    if (typeof n !== 'number' || !Number.isFinite(n)) throw new TypeError(name + ' must be finite');
  }
  function create() {
    let q = [1,0,0,0], velocity = [0,0,0,0], motion = null, exactSide = 0;
    function start(target, kind, endpoints, chooseShortest = true) {
      let to = unit(target);
      if (chooseShortest && dot(q,to)<0) to=to.map(x=>-x);
      motion = {from:q.slice(), to, v:velocity.slice(), elapsed:0, kind, endpoints};
    }
    function rotate(yaw, pitch) {
      finite(yaw,'yaw'); finite(pitch,'pitch');
      // A single screen-space rotation-vector increment makes (-yaw,-pitch)
      // its exact inverse, even when both components are nonzero.
      q=unit(mul(rotationVector(pitch,yaw,0),q));
      exactSide=null; motion=null; velocity=[0,0,0,0];
    }
    function flip() {
      if (motion && motion.kind === 'flip') {
        // A second flip reverses an interrupted flip to the previous endpoint.
        const e=motion.endpoints;
        start(e.back,'flip',{back:e.forward,forward:e.back});
      } else {
        const from=q.slice(), to=unit(mul([0,0,1,0],q));
        // A new flip is constrained to screen Y, even after a tilted face.
        velocity=[0,0,0,0];
        // Fix the otherwise ambiguous half-turn to positive screen Y.
        start(to,'flip',{back:from,forward:to},false);
      }
    }
    function face(side) {
      if (!Number.isInteger(side) || side<0 || side>3) throw new RangeError('side must be 0, 1, 2, or 3');
      const angle=[0,Math.PI/2,Math.PI,-Math.PI/2][side];
      start(rotationVector(0,angle,0),'face',null);
      motion.side=side;
    }
    function advance(seconds) {
      finite(seconds,'seconds');
      if (seconds<0) throw new RangeError('seconds must not be negative');
      if (!motion || seconds===0) return !!motion;
      const m=motion; m.elapsed=Math.min(DURATION,m.elapsed+seconds);
      if (m.elapsed===DURATION) {
        q=m.to.slice(); velocity=[0,0,0,0]; exactSide=m.kind==='face'?m.side:null; motion=null; return false;
      }
      // Normalized quaternion Hermite: preserves quaternion and angular
      // velocity on an animated retarget; arrives at rest at the target.
      exactSide=null;
      const u=m.elapsed/DURATION, u2=u*u, u3=u2*u;
      const h00=2*u3-3*u2+1, h10=u3-2*u2+u, h01=-2*u3+3*u2;
      const d00=6*u2-6*u, d10=3*u2-4*u+1, d01=-6*u2+6*u;
      const h=m.from.map((x,i)=>h00*x+h10*DURATION*m.v[i]+h01*m.to[i]);
      const dh=m.from.map((x,i)=>(d00*x+d10*DURATION*m.v[i]+d01*m.to[i])/DURATION);
      const n=norm(h);
      if (!(n>1e-12)) throw new Error('interpolation became singular');
      q=h.map(x=>x/n);
      const radial=dot(q,dh);
      velocity=dh.map((x,i)=>(x-q[i]*radial)/n);
      return true;
    }
    function project(p) {
      if (!Array.isArray(p) || p.length!==3) throw new TypeError('point must be a 3-element array');
      p.forEach((x,i)=>finite(x,'point['+i+']'));
      const [a,b,c]=p;
      if (exactSide!==null) return [[a,b,c],[c,b,-a],[-a,b,-c],[-c,b,a]][exactSide];
      const [w,x,y,z]=q;
      // Equivalent to q * [0,...p] * conjugate(q), with no perspective.
      const tx=2*(y*c-z*b), ty=2*(z*a-x*c), tz=2*(x*b-y*a);
      return [a+w*tx+y*tz-z*ty,b+w*ty+z*tx-x*tz,c+w*tz+x*ty-y*tx];
    }
    return {rotate,flip,face,advance,project};
  }
  return {create};
});
