// Words are stored least-significant place first. A high-to-low transition
// carries into the next place. Replay, scrub and history use the same state.
export class Counter {
  constructor(value=0n){this.set(value)}
  set(value){
    this.value=BigInt(value);
    if(this.value<0n)throw new RangeError('Counter must be nonnegative');
    this.bits=[...this.value.toString(2)].reverse().map(Number);
  }
  next(){
    let i=0;
    while(this.bits[i]===1){this.bits[i++]=0}
    this.bits[i]=1;
    this.value+=1n;
  }
  advance(n){for(let i=0;i<n;i++)this.next()}
  sample(period){return Number(this.value%BigInt(period))}
}
export function bit(value,i){return Number(BigInt(Math.trunc(value))>>BigInt(i)&1n)}
export function hamming(a,b){let x=(a^b)>>>0,n=0;while(x){n++;x&=x-1}return n}
