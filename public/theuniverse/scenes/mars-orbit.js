import {asset,program,orbit} from './orbit.js';
export async function mount(canvas,signal){
 const gl=canvas.getContext('webgl2',{antialias:false,alpha:false});
 if(!gl)throw Error('WebGL 2 required');
 const image=async name=>createImageBitmap(await (await asset(name,signal)).blob(),{colorSpaceConversion:'none'});
 const [vs,fs,color,relief,detail]=await Promise.all([
  ...['way.vert','mars.frag'].map(async n=>(await asset(n,signal)).text()),
  image('mars.jpg'),image('mars-mola.png'),image('mars-detail.jpg')
 ]);
 signal.throwIfAborted();
 const u=program(gl,vs,fs);
 [color,relief,detail].forEach((bitmap,i)=>{
  const target=gl.TEXTURE_2D;
  gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(target,gl.createTexture());
  gl.texImage2D(target,0,i===1?gl.R8:gl.RGBA8,i===1?gl.RED:gl.RGBA,gl.UNSIGNED_BYTE,bitmap);
  if(i!==2)gl.texParameteri(target,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.generateMipmap(target);
  gl.uniform1i(i===2?u.detail:i?u.elevation:u.surface,i);
  bitmap.close();
 });
 return orbit(canvas,signal,{initial:[-1.23,-.2,1280],min:38,max:18500,rate:h=>Math.min(2.4,h/2550)},(w,h,alt,basis,fine)=>{
  gl.viewport(0,0,w,h);
  gl.uniform2f(u.aspect,w/h,1);
  gl.uniformMatrix3fv(u.basis,false,basis);
  gl.uniform1f(u.alt,alt);
  gl.uniform1i(u.fine,fine);
  gl.drawArrays(gl.TRIANGLES,0,3);
 });
}
