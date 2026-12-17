// A mathematical presentation of the source's Tonalpohualli pair.  The depths
// are diagram coordinates, not a claim about the physical Aztec Sun Stone.
const tau=2*Math.PI;
const mod=(n,m)=>((n%m)+m)%m;
export function makeTonalModel(source) {
  const {slot,raw}=source||{};
  if(!Number.isInteger(slot)||slot<0||slot>=260||!raw||!Number.isInteger(raw.num)||raw.num<1||raw.num>13||!Number.isInteger(raw.name)||raw.name<1||raw.name>20)
    throw new RangeError('Expected a source Clock.read("sun", date) result');
  const R=1.0,r=.28;
  const pairs=Array.from({length:260},(_,i)=>{
    const offset=i-slot,number=mod(raw.num-1+offset,13)+1,sign=mod(raw.name-1+offset,20)+1;
    // The source selection travels left around twenty sectors. The second
    // coordinate is the independent thirteen-place number, not a depth scan.
    const a=Math.PI/2-tau*(sign-1)/20,b=tau*(number-1)/13;
    return Object.freeze({id:'day:'+i,slot:i,number,sign,
      xyz:Object.freeze([(R+r*Math.cos(b))*Math.cos(a),(R+r*Math.cos(b))*Math.sin(a),r*Math.sin(b)])});
  });
  return Object.freeze({id:'tonalpohualli',date:source.date,slot,number:raw.num,sign:raw.name,
    caption:source.value,period:260,pairs:Object.freeze(pairs)});
}
export function turn(p,yaw,pitch){
  const [x,y,z]=p,cy=Math.cos(yaw),sy=Math.sin(yaw),cx=Math.cos(pitch),sx=Math.sin(pitch);
  const qx=cy*x+sy*z,qz=-sy*x+cy*z;
  return [qx,cx*y-sx*qz,sx*y+cx*qz];
}
export function distance(a,b){return Math.hypot(...a.map((v,i)=>v-b[i]))}
