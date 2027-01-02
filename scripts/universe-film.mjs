// Store the web encode in pieces below the repository's individual file limit.
// Browsers get one seekable MP4, with the timed text kept separate.
import {createHash} from 'node:crypto';
import {createReadStream,createWriteStream} from 'node:fs';
import {mkdir,readFile,readdir,rename,rm} from 'node:fs/promises';
import {pipeline} from 'node:stream/promises';

const source=new URL('../media/theuniverse/',import.meta.url);
const movie=new URL('../public/theuniverse/film.mp4',import.meta.url);
const temp=new URL('film.mp4.tmp',movie);
await mkdir(new URL('.',movie),{recursive:true});
const expected=(await readFile(new URL('sha256',source),'utf8')).trim();
const pieces=(await readdir(source)).filter(name=>/^film\.\d{3}$/.test(name)).sort();
if(!pieces.length)throw Error('Missing Universe film');
const hash=createHash('sha256');
async function* chunks(){
 for(const piece of pieces){
  for await(const chunk of createReadStream(new URL(piece,source))){
   hash.update(chunk);
   yield chunk;
  }
 }
}
try{
 await pipeline(chunks(),createWriteStream(temp));
 if(hash.digest('hex')!==expected)throw Error('Incomplete Universe film');
 await rename(temp,movie);
}finally{
 await rm(temp,{force:true});
}
