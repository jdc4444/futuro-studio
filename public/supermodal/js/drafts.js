// The reviewed studies, kept together without changing the installed startup animation.
export const drafts = [
  { id:'spin', name:'Original · Spin', seconds:12, rotation:12 },
  { id:'descent', name:'Study · Descent', seconds:9, rotation:0 },
  { id:'a', name:'A · Descent + spin', seconds:9, rotation:18 },
  { id:'b', name:'B · Even flow', seconds:18, rotation:18 },
  { id:'c', name:'C · Shape flow', seconds:18, rotation:18 },
  { id:'d', name:'D · Ripples', seconds:10, rotation:18 },
  { id:'e', name:'E · Loss landscape', seconds:16, rotation:24 },
  { id:'f', name:'F · Supermodal terrain', seconds:16, rotation:24 },
  { id:'g', name:'G · Deeper waves', seconds:16, rotation:24 },
  { id:'h', name:'H · Balanced waves', seconds:16, rotation:24 },
  { id:'i', name:'I · Forcefield', seconds:18, rotation:24 },
  { id:'j', name:'J · Living field', seconds:24, rotation:24 },
  { id:'k', name:'K · Outward waves', seconds:16, rotation:24 },
  { id:'l', name:'L · Billowing field', seconds:24, rotation:24 },
  { id:'m', name:'M · Silk field', seconds:36, rotation:24 },
  { id:'n', name:'N · Gravity field', seconds:24, rotation:24 },
];
const palette = [[.93,.16,.13],[.82,.22,.62],[.36,.42,.86],[.36,.62,.9]];
const landscapePalette = [[.29,.10,.82],[.08,.28,.98],[.02,.80,.98],[.16,.94,.53],[.87,.98,.13],[1,.65,.06],[.97,.08,.12]];
const loss = (x,y) => x*x+.4*y*y;
const smooth = t => t*t*t*(t*(t*6-15)+10);
const gaussian = (x,y,cx,cy,sx,sy) => Math.exp(-((x-cx)**2/sx+(y-cy)**2/sy));

export function field(draft, time, reduced=false, interaction={}) {
  if(draft.id==='i')return forcefield(time,reduced,interaction);
  if(draft.id==='j')return livingField(time,reduced,interaction);
  if(draft.id==='k')return outwardField(time,reduced,interaction);
  if(draft.id==='l')return livingField(time,reduced,interaction,true);
  if(draft.id==='m')return silkField(time,reduced,interaction);
  if(draft.id==='n')return livingField(time,reduced,interaction,true);
  const {id,seconds} = draft;
  const phase = reduced ? 0 : time/seconds*Math.PI*2;
  const cycle = time/seconds%1;
  const u = reduced ? 1 : cycle<.72 ? cycle/.72 : cycle<.84 ? 1 : 1-smooth((cycle-.84)/.16);
  const residual = (Math.exp(-4*u)-Math.exp(-4))/(1-Math.exp(-4));
  const smallResidual = reduced ? 0 : .08+.045*Math.cos(phase);
  const drift = reduced ? 0 : .09*Math.sin(phase);
  function height(x,y) {
    const base = loss(x,y);
    const envelope = Math.max(0,(1-x*x)*(1-y*y));
    if (id==='e') {
      const peaks=1.02*gaussian(x,y,-.55+drift,.45,.15,.23)
        +1.22*gaussian(x,y,.52,.28-drift,.29,.25)
        +.36*gaussian(x,y,-.78,-.55,.21,.19);
      const valley=.94*gaussian(x,y,.02+drift,-.48,.20,.24);
      return .20+peaks-valley+(reduced ? 0 : .16*Math.sin(3.8*x+2.2*y-phase)*Math.cos(2.1*x-3.2*y+phase));
    }
    if (reduced || id==='spin') return base;
    if (id==='a'||id==='descent') {
      const folds=Math.sin(5*x+2*y-2.2*u)*Math.cos(4*y-1.4*u);
      return base+envelope*residual*(.34*folds+.28*x-.20*y);
    }
    if (id==='b') {
      const folds=Math.sin(5*x+2*y-phase)*Math.cos(4*y+phase);
      return base+envelope*smallResidual*(.34*folds+.20*x-.14*y);
    }
    if (id==='c') {
      const a=.82+.28*Math.cos(phase), b=.42+.19*Math.sin(phase);
      const cross=.14*Math.sin(phase)*x*y;
      const shift=-.13*Math.cos(phase)*x+.09*Math.sin(phase)*y;
      return (.88+.27*Math.sin(phase))*(a*x*x+b*y*y+cross+shift);
    }
    if (id==='d') {
      const r=Math.sqrt(x*x+y*y+.035);
      return base+.24*Math.cos(9*r-phase)*Math.exp(-.35*r*r);
    }
    if (id==='f') {
      const ridges=.65*Math.sin(3.6*x+1.8*y-phase)+.35*Math.cos(1.8*x-3.8*y+phase);
      return base+.34*Math.pow(envelope,.65)*ridges;
    }
    const balanced=id==='h';
    const rim=balanced ? .12 : .24;
    const ridges=balanced
      ? .675*Math.sin(4.3*x+1.95*y-phase)+.325*Math.cos(2*x-4.3*y+phase)
      : .70*Math.sin(5*x+2.1*y-phase)+.30*Math.cos(2.2*x-4.8*y+phase);
    return base+(balanced ? .595 : .85)*(rim+(1-rim)*Math.pow(envelope,.65))*ridges;
  }
  function rgb(x,y,z) {
    let value=z, light=1;
    if (id==='a'||id==='descent') {
      const level=1.12*(1-u)**2, width=.045+.10*residual;
      const band=Math.exp(-(((loss(x,y)-level)/width)**2)/2);
      value=loss(x,y)+.27*residual-.46*band;
    } else if ((id==='b'||id==='c')&&!reduced) {
      const band=.5+.5*Math.cos(Math.PI*2*Math.sqrt(Math.max(0,z)/1.4)+phase);
      value=z+(id==='b' ? .10*smallResidual : 0)-.13*band*Math.exp(-.35*Math.max(0,z));
    }
    if (id==='g'||id==='h') {
      const dx=(height(x+.015,y)-height(x-.015,y))/.03;
      const dy=(height(x,y+.015)-height(x,y-.015))/.03;
      const strength=id==='h' ? .11 : .22;
      light=Math.min(1,1-strength+strength*Math.max(0,(-.35*dx-.45*dy+1)/(1.15*Math.hypot(dx,dy,1))));
    }
    const stops=id==='e' ? landscapePalette : palette;
    const normalized=id==='e' ? (value+.65)/2.05 : value/1.4;
    const at=Math.min(1,Math.max(0,normalized))*(stops.length-1);
    const i=Math.min(stops.length-2,Math.floor(at)), f=at-i;
    return stops[i].map((a,k)=>light*(a+(stops[i+1][k]-a)*f));
  }
  return {height,rgb};
}

// I is a spatial field: the same pointer location always defines the same target shape.
// Time only drives the viewer's easing and rotation, never a preset deformation.
export function forcefield(time,reduced=false,interaction={}) {
  const rest=field(drafts.find(d=>d.id==='c'),0,reduced);
  const strength=reduced ? 0 : Math.max(0,Math.min(1,interaction.strength||0));
  const px=interaction.x||0,py=interaction.y||0;
  function height(x,y) {
    const base=rest.height(x,y);
    if(!strength)return base;
    const r2=(x-px)**2+(y-py)**2;
    // A local indentation with a broad raised wave around it, centered on the pointer.
    const bend=-.70*(1-2.6*r2)*Math.exp(-2.6*r2);
    return base+strength*bend;
  }
  return {height,rgb:rest.rgb};
}

// J keeps its spatial folds; L lets broader folds roll slowly through the cursor-shaped field.
export function livingField(time,reduced=false,interaction={},billowing=false) {
  const rest=field(drafts.find(d=>d.id==='c'),0,reduced);
  const strength=reduced ? 0 : Math.max(0,Math.min(1,interaction.strength||0));
  const px=interaction.x||0,py=interaction.y||0;
  const phase=reduced ? 0 : time/24*Math.PI*2;
  function height(x,y) {
    const base=rest.height(x,y);
    if(!strength)return base;
    const dx=x-px,dy=y-py,r2=dx*dx+dy*dy;
    if(billowing) {
      // Long, gently curved folds drift through one another like a light membrane.
      // The pointer translates the whole field rather than selecting a target shape.
      const u=dx+.14*Math.sin(1.4*dy-phase);
      const v=dy+.12*Math.sin(1.2*dx+phase);
      const rim=.18+.82*Math.pow(Math.max(0,(1-x*x)*(1-y*y)),.65);
      const folds=.72*Math.sin(3.3*u+1.5*v-phase)-.28*Math.cos(1.5*u-3.4*v+phase);
      const pull=-.10*(1-1.5*r2)*Math.exp(-1.5*r2);
      return base+strength*(.62*rim*Math.exp(-.30*r2)*folds+pull);
    }
    const rim=.12+.88*Math.pow(Math.max(0,(1-x*x)*(1-y*y)),.65);
    const folds=.675*Math.sin(4.3*dx+1.95*dy)-.325*Math.cos(2*dx-4.3*dy);
    const pull=-.24*(1-2*r2)*Math.exp(-2*r2);
    return base+strength*(.82*rim*Math.exp(-.48*r2)*folds+pull);
  }
  function rgb(x,y,z,gradient) {
    const dx=gradient?.dx??(height(x+.015,y)-height(x-.015,y))/.03;
    const dy=gradient?.dy??(height(x,y+.015)-height(x,y-.015))/.03;
    const normal=Math.hypot(dx,dy,1);
    const diffuse=Math.max(0,Math.min(1,(1-.35*dx-.45*dy)/(1.15*normal)));
    const pearl=.035*Math.pow(Math.max(0,(1+.25*dx-.3*dy)/(1.1*normal)),6);
    const breath=reduced ? 0 : .009*Math.sin(phase+.7*x-.5*y);
    const light=.89+.11*diffuse;
    return rest.rgb(x,y,z+.055).map(c=>Math.max(0,Math.min(1,c*light+pearl+breath)));
  }
  return {height,rgb};
}

// Continuous, broad waves propagate away from the cursor, even when it is held still.
export function outwardField(time,reduced=false,interaction={}) {
  const rest=field(drafts.find(d=>d.id==='c'),0,reduced);
  const appearance=livingField(time,reduced,interaction);
  const strength=reduced ? 0 : Math.max(0,Math.min(1,interaction.strength||0));
  const px=interaction.x||0,py=interaction.y||0;
  const phase=reduced ? 0 : time/16*Math.PI*2;
  function height(x,y) {
    const base=rest.height(x,y);
    if(!strength)return base;
    const dx=x-px,dy=y-py,r2=dx*dx+dy*dy;
    // Rounded distance keeps the source smooth; a slight ellipse softens perfect rings.
    const radius=Math.sqrt(r2+.025)-Math.sqrt(.025);
    const ellipse=Math.sqrt(1.15*dx*dx+.85*dy*dy+.20*dx*dy+.025)-Math.sqrt(.025);
    const rim=.12+.88*Math.pow(Math.max(0,(1-x*x)*(1-y*y)),.65);
    const falloff=Math.exp(-.18*r2)/Math.sqrt(1+.75*r2);
    // Positive radius minus time makes each crest travel outward at H's 16-second pace.
    const waves=.80*Math.cos(4.4*radius-phase)+.20*Math.cos(4.4*ellipse-phase+.5);
    return base+strength*(.64*rim*falloff*waves-.10*Math.exp(-1.8*r2));
  }
  function rgb(x,y,z,gradient) {
    return appearance.rgb(x,y,z,gradient??{
      dx:(height(x+.015,y)-height(x-.015,y))/.03,
      dy:(height(x,y+.015)-height(x,y-.015))/.03,
    });
  }
  return {height,rgb};
}

// A continuous ocean-like field: long swells, no radial source or central indentation.
export function silkField(time,reduced=false,interaction={}) {
  const rest=field(drafts.find(d=>d.id==='c'),0,reduced);
  const strength=reduced ? 0 : Math.max(0,Math.min(1,interaction.strength||0));
  const px=interaction.x||0,py=interaction.y||0;
  const phase=reduced ? 0 : time/36*Math.PI*2;
  function height(x,y) {
    const base=rest.height(x,y);
    if(reduced)return base;
    const envelope=.35+.65*Math.exp(-.65*(x*x+y*y));
    const idle=.035*envelope*(.7*Math.sin(2.2*x+1.1*y-phase)+.3*Math.cos(1.3*x-2.6*y+phase));
    const dx=x-px,dy=y-py,r2=dx*dx+dy*dy;
    const u=dx+.10*Math.sin(1.2*dy-phase);
    const v=dy+.08*Math.sin(1.1*dx+phase);
    const swells=.70*Math.sin(3.7*u+1.65*v-phase)
      -.25*Math.cos(1.65*u-3.35*v+phase+.5)
      +.05*Math.sin(4.8*u+2.2*v-phase+1.4);
    return base+idle+.58*strength*envelope*Math.exp(-.30*r2)*swells;
  }
  const silkPalette=[[.60,.045,.19],[.89,.15,.33],[.69,.25,.61],[.38,.43,.85],[.40,.68,.94]];
  function rgb(x,y,z) {
    const level=Math.max(0,Math.min(1,(z+.20)/1.8))*4;
    const at=Math.min(3,Math.floor(level)),u=level-at;
    // Cubic pigment interpolation keeps color flowing through stop boundaries.
    const a=silkPalette[Math.max(0,at-1)],b=silkPalette[at];
    const c=silkPalette[at+1],d=silkPalette[Math.min(4,at+2)];
    return b.map((v,k)=>Math.max(0,Math.min(1,.5*((2*v)+(-a[k]+c[k])*u
      +(2*a[k]-5*v+4*c[k]-d[k])*u*u+(-a[k]+3*v-3*c[k]+d[k])*u*u*u))));
  }
  return {height,rgb};
}
