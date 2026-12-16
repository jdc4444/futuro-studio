// Read a local, non-ZIP64 edition one member at a time. No upload or extraction to disk.
class SymbolArchive {
  constructor(file, entries) { this.file = file; this.entries = entries; }
  static async open(file) {
    const last = Math.min(65557, file.size);
    const tail = new DataView(await file.slice(file.size-last).arrayBuffer());
    let e = last-22;
    while (e >= 0 && (tail.getUint32(e,true)!==0x06054b50 || e+22+tail.getUint16(e+20,true)!==last)) e--;
    if (e < 0) throw Error('Choose an edition ZIP with a central directory.');
    const count=tail.getUint16(e+10,true), size=tail.getUint32(e+12,true), start=tail.getUint32(e+16,true);
    if (count===65535 || start+size>file.size || size>32*1024*1024) throw Error('Unsupported edition directory.');
    const index = await file.slice(start,start+size).arrayBuffer(), v=new DataView(index), entries=new Map();
    const decoder=new TextDecoder(); let i=0;
    for(let n=0;n<count;n++){
      if(i+46>size || v.getUint32(i,true)!==0x02014b50) throw Error('Damaged edition directory.');
      const length=v.getUint16(i+28,true), extra=v.getUint16(i+30,true), comment=v.getUint16(i+32,true);
      const name=decoder.decode(new Uint8Array(index,i+46,length));
      entries.set(name,{method:v.getUint16(i+10,true),compressed:v.getUint32(i+20,true),size:v.getUint32(i+24,true),offset:v.getUint32(i+42,true)});
      i+=46+length+extra+comment;
    }
    return new SymbolArchive(file,entries);
  }
  async blob(name,mime='application/octet-stream'){
    const m=this.entries.get(name);
    if(!m || m.size>32*1024*1024) throw Error('Missing or oversized edition member '+name);
    const h=new DataView(await this.file.slice(m.offset,m.offset+30).arrayBuffer());
    if(h.getUint32(0,true)!==0x04034b50) throw Error('Damaged entry '+name);
    const start=m.offset+30+h.getUint16(26,true)+h.getUint16(28,true);
    const packed=this.file.slice(start,start+m.compressed);
    if(m.method===0 && packed.size===m.size)return packed.slice(0,packed.size,mime);
    if(m.method!==8)throw Error('Unsupported compression in '+name);
    const stream=packed.stream().pipeThrough(new DecompressionStream('deflate-raw'));
    const raw=await new Response(stream).blob();
    if(raw.size!==m.size)throw Error('Incomplete entry '+name);
    return raw.slice(0,raw.size,mime);
  }
  async text(name){return (await this.blob(name)).text();}
  async json(name){return JSON.parse(await this.text(name));}
}
