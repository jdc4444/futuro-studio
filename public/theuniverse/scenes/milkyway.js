import {starlight} from './starlight.js';
import {asset,program,orbit} from './orbit.js';
export async function mount(canvas,signal){
 const gl=canvas.getContext('webgl2',{alpha:false,antialias:false});
 if(!gl)throw Error('WebGL 2 required');
 const text=async n=>(await asset(n,signal)).text();
 const [vs,fs]=await Promise.all([text('way.vert'),text('way.frag')]);
 const u=program(gl,vs,fs);
 const matrix=[[0.05730263464174715, 0.8734459415876137, 0.4835375840482739], [0.4940558081284182, -0.4456793831300749, 0.7465110487510359], [-0.8675397780607469, -0.19611750196482478, 0.45706964338641753]];
  const sources = [
    ["uArms", "arms.u8", 512, 512, 0, "byte"],
    ["uGlow", "glow.f32", 2048, 1, 0, "float"],
    ["uReal", "sundust.f16", 128, 64, 130, "half"],
    ["uYoung", "born.f16", 80, 80, 80, "half"],
    ["uClouds", "dust.u8", 256, 256, 24, "byte"],
    ["uWisps", "wisps.u8", 64, 64, 128, "byte"],
  ];
  const arrays = await Promise.all(
    sources.map(async ([, url]) => {
      const res = await asset(url,signal);
      if (!res.ok) throw Error(url);
      return res.arrayBuffer();
    }),
  );
  const maps = sources.map(([key, url, w, h, d, fmt], i) => {
    const tex = gl.createTexture(),
      target = d ? gl.TEXTURE_3D : gl.TEXTURE_2D;
    gl.bindTexture(target, tex);
    const [format, base, type, buf] =
      fmt === "half"
        ? [gl.R16F, gl.RED, gl.HALF_FLOAT, new Uint16Array(arrays[i])]
        : fmt === "byte"
          ? [gl.R8, gl.RED, gl.UNSIGNED_BYTE, new Uint8Array(arrays[i])]
          : [gl.RGBA32F, gl.RGBA, gl.FLOAT, new Float32Array(arrays[i])];
    if (buf.length !== w * h * (d || 1) * (fmt === "float" ? 4 : 1))
      throw Error("Wrong texture size " + url);
    if (d) gl.texImage3D(target, 0, format, w, h, d, 0, base, type, buf);
    else gl.texImage2D(target, 0, format, w, h, 0, base, type, buf);
    const filter = fmt === "float" ? gl.NEAREST : gl.LINEAR;
    gl.texParameteri(target, gl.TEXTURE_MIN_FILTER, filter);
    gl.texParameteri(target, gl.TEXTURE_MAG_FILTER, filter);
    for (const axis of [
      gl.TEXTURE_WRAP_S,
      gl.TEXTURE_WRAP_T,
      ...(d ? [gl.TEXTURE_WRAP_R] : []),
    ]) {
      if (key !== "uWisps" && !(key === "uReal" && axis === gl.TEXTURE_WRAP_S))
        gl.texParameteri(target, axis, gl.CLAMP_TO_EDGE);
    }
    return { key, tex, target };
  });

 maps.forEach(({key,tex,target},i)=>{
  gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(target,tex);gl.uniform1i(u[key],i);
 });
 gl.uniformMatrix3fv(u.uDisc,false,[0,1,2].flatMap(i=>matrix.map(r=>r[i])));
 gl.uniform4fv(u.uGo,[0,0,1,0]);
 gl.uniform1f(u.uSize,1);gl.uniform1f(u.uGrown,1);
 const stars=starlight(gl);
 return orbit(canvas,signal,{initial:[-.65,.54,canvas.clientWidth<canvas.clientHeight?34:24],min:.22,max:95,rate:()=>2.5},
 (w,h,r,basis,fine)=>{
  gl.viewport(0,0,w,h);
  gl.uniformMatrix3fv(u.uBack,false,basis);
  const eye=basis.slice(6).map((v,i)=>-v*r+[8.2,0,.025][i]*Math.exp(-r/6));
  gl.uniform3fv(u.uFrom,eye);
  gl.uniform2f(u.uAspect,w/h,1);
  const focal=2*Math.min(1,Math.pow(w/h,.62));
  gl.uniform1f(u.uFov,focal);
  gl.uniform1f(u.uMeter,-7.8);
  gl.uniform1f(u.uShare,fine==='drift'?1.25:fine?1.85:.5);
  gl.drawArrays(gl.TRIANGLES,0,3);
  stars(basis,eye,w,h,focal);
 });
}
