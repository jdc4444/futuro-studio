// Carbon studies use a depth-sorted canvas. Project through the studio motion
// runtime's orthographic camera, so planar cuts and 3D studies share one surface.
//
// Constructive abstraction layers in Stage (0 -> 1 -> 2 -> 3 -> 4):
//   0 · Places (!flag('geometry')) & 0-simplices: Counter bits (○/●) and api.dot()
//   1 · Lines  (flag('edges')):    1-simplices api.line() & api.ring()
//   2 · Planes (flag('faces')):    2-simplices api.face()
//   3 · Shells (flag('shading')):  3D dielectric Fresnel crystal/glass boundary api.shell()
//   4 · Field  (flag('shading')):  Additive HDR SDF capsule radiance + Dual-Kawase bloom + ACES api.capsule()
// Peeling off Light (shading) drops Layers 3-4 cleanly back to Layer 1-2 Euclidean vector lines & planes;
// peeling off Planes (faces) evokes the containerless field in mid-air; Places only collapses to Layer 0 bits.

import {bit,hamming} from './kernel.js';

const MAX_CAPSULES = 7200;

class StageOpticalField {
  constructor() {
    this.canvas = document.createElement('canvas');
    const gl = this.canvas.getContext('webgl', {
      alpha: true,
      antialias: false,
      premultipliedAlpha: true,
      preserveDrawingBuffer: false,
    });
    this.gl = gl;
    if (!gl) return;

    this.extHalfFloat = gl.getExtension('OES_texture_half_float');
    this.extHalfFloatLinear = gl.getExtension('OES_texture_half_float_linear');
    this.useHalfFloatFBO = false;
    if (this.extHalfFloat && this.extHalfFloatLinear) {
      // Probe renderability of HALF_FLOAT_OES FBO
      const testTex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, testTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 4, 4, 0, gl.RGBA, this.extHalfFloat.HALF_FLOAT_OES, null);
      const testFb = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, testFb);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, testTex, 0);
      this.useHalfFloatFBO = (gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.deleteFramebuffer(testFb);
      gl.deleteTexture(testTex);
    }

    const compile = (type, src) => {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      return sh;
    };
    const link = (vs, fs) => {
      const p = gl.createProgram();
      gl.attachShader(p, compile(gl.VERTEX_SHADER, vs));
      gl.attachShader(p, compile(gl.FRAGMENT_SHADER, fs));
      gl.linkProgram(p);
      return p;
    };

    this.progGlass = link(`
      attribute vec3 a_pos;
      attribute vec3 a_nrm;
      uniform mat4 u_mvp;
      uniform mat3 u_rot;
      varying vec3 v_nrm;
      varying float v_z;
      void main() {
        v_nrm = u_rot * a_nrm;
        v_z = a_pos.z;
        gl_Position = u_mvp * vec4(a_pos, 1.0);
      }
    `, `
      precision mediump float;
      varying vec3 v_nrm;
      varying float v_z;
      uniform float u_lightness;
      uniform float u_color;
      uniform float u_faceGain;
      void main() {
        vec3 n = normalize(v_nrm);
        float ndv = abs(n.z);
        float fresnel = pow(max(0.0, 1.0 - ndv), 2.65);
        float bevel = pow(max(0.0, 1.0 - ndv), 7.5);
        float neckGlow = exp(-abs(v_z) * 14.0) * 0.26;

        vec3 darkBg   = u_color < 0.5 ? vec3(0.024, 0.026, 0.032) : vec3(0.018, 0.032, 0.082);
        vec3 darkRim  = u_color < 0.5 ? vec3(0.76, 0.80, 0.86)    : vec3(0.32, 0.74, 1.00);
        vec3 darkCol  = darkBg + darkRim * (fresnel * 0.42 + bevel * 0.30 + neckGlow);
        float darkA   = clamp((0.80 + fresnel * 0.17) * u_faceGain, 0.0, 0.97);

        // Light-paper reading: clear museum quartz prism with graphite/cobalt Fresnel bevels
        vec3 lightBg  = u_color < 0.5 ? vec3(0.91, 0.92, 0.90)    : vec3(0.87, 0.90, 0.95);
        vec3 lightRim = u_color < 0.5 ? vec3(0.18, 0.19, 0.18)    : vec3(0.14, 0.30, 0.62);
        vec3 lightCol = mix(lightBg, lightRim, clamp(fresnel * 0.62 + bevel * 0.42 + neckGlow * 0.75, 0.0, 0.92));
        float lightA  = clamp((0.46 + fresnel * 0.44 + bevel * 0.18) * u_faceGain, 0.0, 0.94);

        vec3 col = mix(darkCol, lightCol, u_lightness);
        float alpha = mix(darkA, lightA, u_lightness);
        gl_FragColor = vec4(col * alpha, alpha);
      }
    `);

    this.progRibbon = link(`
      attribute vec3 a_p0;
      attribute vec3 a_p1;
      attribute vec2 a_uv;
      attribute vec3 a_style;
      uniform mat4 u_mvp;
      uniform vec2 u_res;
      uniform float u_pxScale;
      varying vec2 v_local;
      varying float v_halfLen;
      varying float v_rPx;
      varying float v_int;
      varying float v_hue;
      void main() {
        vec4 c0 = u_mvp * vec4(a_p0, 1.0);
        vec4 c1 = u_mvp * vec4(a_p1, 1.0);
        float nearW = 0.045;
        if (c0.w < nearW && c1.w < nearW) {
          gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
          return;
        }
        if (c0.w < nearW) {
          float t = (nearW - c0.w) / max(1e-5, c1.w - c0.w);
          c0 = mix(c0, c1, t);
        } else if (c1.w < nearW) {
          float t = (nearW - c1.w) / max(1e-5, c0.w - c1.w);
          c1 = mix(c1, c0, t);
        }
        float w0 = c0.w;
        float w1 = c1.w;
        vec2 s0 = ((c0.xy / w0) * 0.5 + 0.5) * u_res;
        vec2 s1 = ((c1.xy / w1) * 0.5 + 0.5) * u_res;

        vec2 diff = s1 - s0;
        float segL = length(diff);
        vec2 dir = segL > 0.001 ? (diff / segL) : vec2(1.0, 0.0);
        vec2 nrm = vec2(-dir.y, dir.x);

        float wMid = mix(w0, w1, a_uv.y);
        float rPx = clamp(a_style.x * u_pxScale * (4.95 / max(0.25, wMid)), 0.80, 24.0);
        float cap = 0.40 * rPx;
        float halfL = 0.5 * segL;

        float along = mix(-halfL - cap, halfL + cap, a_uv.y);
        float perp  = a_uv.x * rPx;

        vec2 sPos = 0.5 * (s0 + s1) + dir * along + nrm * perp;
        vec2 ndc = (sPos / u_res) * 2.0 - 1.0;
        float zNdc = mix(c0.z / w0, c1.z / w1, a_uv.y);

        gl_Position = vec4(ndc, zNdc, 1.0);
        v_local = vec2(along, perp);
        v_halfLen = halfL;
        v_rPx = rPx;
        v_int = a_style.y;
        v_hue = a_style.z;
      }
    `, `
      precision mediump float;
      varying vec2 v_local;
      varying float v_halfLen;
      varying float v_rPx;
      varying float v_int;
      varying float v_hue;
      uniform float u_color;

      vec3 palette(float h) {
        if (u_color < 0.5) {
          return mix(vec3(0.42, 0.45, 0.50), vec3(0.96, 0.98, 1.00), h);
        }
        vec3 deepSapphire = vec3(0.11, 0.30, 0.96);
        vec3 electricCyan = vec3(0.06, 0.80, 1.00);
        vec3 frothViolet  = vec3(0.56, 0.36, 1.00);
        vec3 hotWhiteAqua = vec3(0.82, 0.96, 1.00);
        if (h < 0.34) return mix(deepSapphire, electricCyan, h / 0.34);
        if (h < 0.70) return mix(electricCyan, frothViolet, (h - 0.34) / 0.36);
        return mix(frothViolet, hotWhiteAqua, (h - 0.70) / 0.30);
      }

      void main() {
        float dx = max(0.0, abs(v_local.x) - v_halfLen);
        float d = length(vec2(dx, v_local.y)) / v_rPx;
        if (d > 1.0) discard;

        float core = exp(-d * d * 8.6);
        float sheath = pow(max(0.0, 1.0 - d * d), 2.35);
        vec3 base = palette(clamp(v_hue, 0.0, 1.0));
        vec3 col = mix(base, vec3(0.92, 0.98, 1.0), core * 0.46);
        float e = v_int * (core * 1.12 + sheath * 0.44);

        gl_FragColor = vec4(col * (e * 0.044), 1.0);
      }
    `);

    this.progBlur = link(`
      attribute vec2 a_quad;
      varying vec2 v_uv;
      void main() {
        v_uv = a_quad * 0.5 + 0.5;
        gl_Position = vec4(a_quad, 0.0, 1.0);
      }
    `, `
      precision mediump float;
      varying vec2 v_uv;
      uniform sampler2D u_tex;
      uniform vec2 u_step;
      void main() {
        vec3 s = texture2D(u_tex, v_uv).rgb * 0.28;
        s += texture2D(u_tex, v_uv + vec2( u_step.x,  u_step.y)).rgb * 0.12;
        s += texture2D(u_tex, v_uv + vec2(-u_step.x,  u_step.y)).rgb * 0.12;
        s += texture2D(u_tex, v_uv + vec2( u_step.x, -u_step.y)).rgb * 0.12;
        s += texture2D(u_tex, v_uv + vec2(-u_step.x, -u_step.y)).rgb * 0.12;
        s += texture2D(u_tex, v_uv + vec2( u_step.x * 2.0, 0.0)).rgb * 0.06;
        s += texture2D(u_tex, v_uv + vec2(-u_step.x * 2.0, 0.0)).rgb * 0.06;
        s += texture2D(u_tex, v_uv + vec2(0.0,  u_step.y * 2.0)).rgb * 0.06;
        s += texture2D(u_tex, v_uv + vec2(0.0, -u_step.y * 2.0)).rgb * 0.06;
        gl_FragColor = vec4(s, 1.0);
      }
    `);

    this.progComp = link(`
      attribute vec2 a_quad;
      varying vec2 v_uv;
      void main() {
        v_uv = a_quad * 0.5 + 0.5;
        gl_Position = vec4(a_quad, 0.0, 1.0);
      }
    `, `
      precision mediump float;
      varying vec2 v_uv;
      uniform sampler2D u_scene;
      uniform sampler2D u_b1;
      uniform sampler2D u_b2;
      uniform float u_lightness;

      vec3 aces(vec3 x) {
        return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
      }

      void main() {
        vec3 hdr = (
          texture2D(u_scene, v_uv).rgb +
          texture2D(u_b1, v_uv).rgb * 0.72 +
          texture2D(u_b2, v_uv).rgb * 0.54
        ) * 6.4;

        float lum = dot(hdr, vec3(0.22, 0.58, 0.20));
        hdr += vec3(0.10, 0.16, 0.24) * max(0.0, lum - 1.35);

        vec3 mapped = aces(hdr);
        float a = clamp(max(mapped.r, max(mapped.g, mapped.b)), 0.0, 1.0);

        // Hue-preserving lightness turnover for superpositional light-paper reading:
        // incandescent white cores invert to deep obsidian-indigo ink while sheaths keep vivid cobalt/cyan/violet chroma.
        float hi = max(mapped.r, max(mapped.g, mapped.b));
        float lo = min(mapped.r, min(mapped.g, mapped.b));
        float mid = 0.5 * (hi + lo);
        vec3 chroma = mapped - vec3(mid);
        vec3 lightInk = clamp(vec3(mix(0.92, 0.04, pow(a, 0.72))) + chroma * 1.18, 0.0, 1.0);

        vec3 outPremul = mix(mapped, lightInk * a, u_lightness);
        gl_FragColor = vec4(outPremul, a);
      }
    `);

    this.quadBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.quadBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, 1,1, -1,-1, 1,1, -1,1]), gl.STATIC_DRAW);

    this.ribbonData = new Float32Array(MAX_CAPSULES * 66);
    this.ribbonBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.ribbonBuf);
    gl.bufferData(gl.ARRAY_BUFFER, this.ribbonData.byteLength, gl.DYNAMIC_DRAW);

    this.meshCache = new WeakMap();
    this.fboW = 0;
    this.fboH = 0;
    this.fboScene = null;
    this.fboB1 = null;
    this.fboB2 = null;
    this.segCount = 0;
  }

  clearAttribs() {
    const gl = this.gl;
    for (let i = 0; i < 6; i++) gl.disableVertexAttribArray(i);
  }

  createFBO(w, h) {
    const gl = this.gl;
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    const texType = this.useHalfFloatFBO ? this.extHalfFloat.HALF_FLOAT_OES : gl.UNSIGNED_BYTE;
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, texType, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const fb = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    return {fb, tex, w, h};
  }

  deleteFBO(fbo) {
    if (!fbo) return;
    this.gl.deleteFramebuffer(fbo.fb);
    this.gl.deleteTexture(fbo.tex);
  }

  ensureSize(w, h) {
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
    if (w === this.fboW && h === this.fboH && this.fboScene) return;
    this.deleteFBO(this.fboScene);
    this.deleteFBO(this.fboB1);
    this.deleteFBO(this.fboB2);
    this.fboW = w;
    this.fboH = h;
    this.fboScene = this.createFBO(w, h);
    this.fboB1 = this.createFBO(Math.max(2, w >> 1), Math.max(2, h >> 1));
    this.fboB2 = this.createFBO(Math.max(2, w >> 2), Math.max(2, h >> 2));
    this.gl.bindFramebuffer(this.gl.FRAMEBUFFER, null);
  }

  resetFrame() {
    this.segCount = 0;
  }

  pushCapsule(ax, ay, az, bx, by, bz, radPx, intensity, hue) {
    if (this.segCount >= MAX_CAPSULES) return;
    const rd = this.ribbonData;
    let o = this.segCount * 66;
    const uvs = [-1,0, 1,0, 1,1, -1,0, 1,1, -1,1];
    for (let v = 0; v < 6; v++) {
      rd[o++] = ax; rd[o++] = ay; rd[o++] = az;
      rd[o++] = bx; rd[o++] = by; rd[o++] = bz;
      rd[o++] = uvs[v * 2]; rd[o++] = uvs[v * 2 + 1];
      rd[o++] = radPx; rd[o++] = intensity; rd[o++] = hue;
    }
    this.segCount++;
  }

  getMeshBuffer(verts) {
    let entry = this.meshCache.get(verts);
    if (!entry) {
      const gl = this.gl;
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STATIC_DRAW);
      entry = {buf, count: (verts.length / 6) | 0};
      this.meshCache.set(verts, entry);
    }
    return entry;
  }

  buildMatrices(aspect, orbitYaw, orbitPitch, zoom, flipX, baseDist) {
    const fov = 0.72;
    const f = 1.0 / Math.tan(fov * 0.5);
    const near = 0.04, far = 20.0;
    const portraitFit = Math.max(1.0, 0.86 / Math.max(0.25, aspect));
    const dist = (baseDist * portraitFit) / Math.max(0.25, zoom);

    // Exact handedness & sightline lock with Stage's zUp([x, y, z]) = [x, z, -y] orthographic camera
    const yawGl = -orbitYaw;
    const pitchGl = -orbitPitch;
    const cy = Math.cos(yawGl), sy = Math.sin(yawGl);
    const cp = Math.cos(pitchGl), sp = Math.sin(pitchGl);
    const cf = Math.cos(flipX), sf = Math.sin(flipX);

    function rotVec(x, y, z) {
      const y1 = y * cf - z * sf;
      const z1 = y * sf + z * cf;
      const xw = x * cy - y1 * sy;
      const yw = x * sy + y1 * cy;
      return [xw, z1 * cp - yw * sp, -yw * cp - z1 * sp];
    }

    const ex = rotVec(1, 0, 0), ey = rotVec(0, 1, 0), ez = rotVec(0, 0, 1);
    const rot3 = new Float32Array([ex[0], ex[1], ex[2], ey[0], ey[1], ey[2], ez[0], ez[1], ez[2]]);

    const sx = f / aspect, syProj = f;
    const nf = 1.0 / (near - far);
    const A = (far + near) * nf, B = (2 * far * near) * nf;

    const mvp = new Float32Array([
      sx * ex[0], syProj * ex[1], A * ex[2], -ex[2],
      sx * ey[0], syProj * ey[1], A * ey[2], -ey[2],
      sx * ez[0], syProj * ez[1], A * ez[2], -ez[2],
      0,          0,              A * (-dist) + B, dist,
    ]);
    return {mvp, rot3, f, dist};
  }

  drawBlurPass(srcTex, dstFbo, stepX, stepY) {
    const gl = this.gl;
    this.clearAttribs();
    gl.bindFramebuffer(gl.FRAMEBUFFER, dstFbo.fb);
    gl.viewport(0, 0, dstFbo.w, dstFbo.h);
    gl.disable(gl.BLEND);
    gl.useProgram(this.progBlur);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.quadBuf);
    const loc = gl.getAttribLocation(this.progBlur, 'a_quad');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, srcTex);
    gl.uniform1i(gl.getUniformLocation(this.progBlur, 'u_tex'), 0);
    gl.uniform2f(gl.getUniformLocation(this.progBlur, 'u_step'), stepX, stepY);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
  }

  prepareScene(wPx, hPx, opts) {
    const gl = this.gl;
    if (!gl) return null;
    this.ensureSize(wPx, hPx);

    const aspect = wPx / Math.max(1, hPx);
    const {mvp, rot3, f, dist} = this.buildMatrices(
      aspect,
      opts.yaw,
      opts.pitch,
      opts.zoom,
      opts.flipX || 0,
      opts.baseDist || 4.05,
    );
    this.lastMvp = mvp;
    this.lastRot3 = rot3;
    const vesselPxH = hPx * ((2.28 * f) / dist);
    const pxScale = Math.min(1.12, Math.max(0.24, Math.sqrt(vesselPxH / 1150.0) * 0.78));

    // Pass 1: HDR Linear SDF Plasma Capsules (evaluated once per frame, shared across both crease halves)
    this.clearAttribs();
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fboScene.fb);
    gl.viewport(0, 0, wPx, hPx);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    if (this.segCount > 0 && opts.showEdges) {
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      gl.useProgram(this.progRibbon);
      gl.uniformMatrix4fv(gl.getUniformLocation(this.progRibbon, 'u_mvp'), false, mvp);
      gl.uniform2f(gl.getUniformLocation(this.progRibbon, 'u_res'), wPx, hPx);
      gl.uniform1f(gl.getUniformLocation(this.progRibbon, 'u_pxScale'), pxScale);
      gl.uniform1f(gl.getUniformLocation(this.progRibbon, 'u_color'), opts.useColor ? 1.0 : 0.0);

      gl.bindBuffer(gl.ARRAY_BUFFER, this.ribbonBuf);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.ribbonData.subarray(0, this.segCount * 66));

      const stride = 11 * 4;
      const bind = (name, size, offsetFloats) => {
        const l = gl.getAttribLocation(this.progRibbon, name);
        gl.enableVertexAttribArray(l);
        gl.vertexAttribPointer(l, size, gl.FLOAT, false, stride, offsetFloats * 4);
      };
      bind('a_p0', 3, 0);
      bind('a_p1', 3, 3);
      bind('a_uv', 2, 6);
      bind('a_style', 3, 8);
      gl.drawArrays(gl.TRIANGLES, 0, this.segCount * 6);
    }

    // Pass 2 & 3: Dual-Scale Kawase Optical Bloom
    this.drawBlurPass(this.fboScene.tex, this.fboB1, 1.35 / this.fboB1.w, 1.35 / this.fboB1.h);
    this.drawBlurPass(this.fboB1.tex, this.fboB2, 1.65 / this.fboB2.w, 1.65 / this.fboB2.h);
    return true;
  }

  composite(wPx, hPx, opts) {
    const gl = this.gl;
    if (!gl || !this.lastMvp) return null;
    const lightness = Math.max(0, Math.min(1, opts.lightness ?? 0));

    // Pass 4: 3D Fresnel Crystal/Quartz Shell + ACES Filmic HDR Composite at target lightness
    this.clearAttribs();
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, wPx, hPx);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    if (opts.shellVerts && opts.showFaces) {
      const mesh = this.getMeshBuffer(opts.shellVerts);
      gl.enable(gl.CULL_FACE);
      gl.useProgram(this.progGlass);
      gl.uniformMatrix4fv(gl.getUniformLocation(this.progGlass, 'u_mvp'), false, this.lastMvp);
      gl.uniformMatrix3fv(gl.getUniformLocation(this.progGlass, 'u_rot'), false, this.lastRot3);
      gl.uniform1f(gl.getUniformLocation(this.progGlass, 'u_lightness'), lightness);
      gl.uniform1f(gl.getUniformLocation(this.progGlass, 'u_color'), opts.useColor ? 1.0 : 0.0);

      gl.bindBuffer(gl.ARRAY_BUFFER, mesh.buf);
      const lPos = gl.getAttribLocation(this.progGlass, 'a_pos');
      const lNrm = gl.getAttribLocation(this.progGlass, 'a_nrm');
      gl.enableVertexAttribArray(lPos);
      gl.vertexAttribPointer(lPos, 3, gl.FLOAT, false, 24, 0);
      gl.enableVertexAttribArray(lNrm);
      gl.vertexAttribPointer(lNrm, 3, gl.FLOAT, false, 24, 12);

      // Render interior back-faces first so zooming inside the crystal chamber surrounds the camera seamlessly
      gl.cullFace(gl.FRONT);
      gl.uniform1f(gl.getUniformLocation(this.progGlass, 'u_faceGain'), 0.42);
      gl.drawArrays(gl.TRIANGLES, 0, mesh.count);

      gl.cullFace(gl.BACK);
      gl.uniform1f(gl.getUniformLocation(this.progGlass, 'u_faceGain'), 1.00);
      gl.drawArrays(gl.TRIANGLES, 0, mesh.count);
      gl.disable(gl.CULL_FACE);
    }

    this.clearAttribs();
    gl.useProgram(this.progComp);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.quadBuf);
    const lQ = gl.getAttribLocation(this.progComp, 'a_quad');
    gl.enableVertexAttribArray(lQ);
    gl.vertexAttribPointer(lQ, 2, gl.FLOAT, false, 0, 0);

    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.fboScene.tex);
    gl.uniform1i(gl.getUniformLocation(this.progComp, 'u_scene'), 0);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.fboB1.tex);
    gl.uniform1i(gl.getUniformLocation(this.progComp, 'u_b1'), 1);
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, this.fboB2.tex);
    gl.uniform1i(gl.getUniformLocation(this.progComp, 'u_b2'), 2);
    gl.uniform1f(gl.getUniformLocation(this.progComp, 'u_lightness'), lightness);

    gl.drawArrays(gl.TRIANGLES, 0, 6);
    return this.canvas;
  }
}

let sharedOpticalField;
function getOpticalField() {
  if (sharedOpticalField === undefined && typeof document !== 'undefined') {
    sharedOpticalField = new StageOpticalField();
    if (!sharedOpticalField.gl) sharedOpticalField = null;
  }
  return sharedOpticalField;
}

function fallbackHueHex(h) {
  if (h < 0.34) return '#2563eb';
  if (h < 0.70) return '#38bdf8';
  if (h < 0.88) return '#8b5cf6';
  return '#e0f2fe';
}

export class Stage{
  constructor(canvas,caption){
    this.canvas=canvas;this.ctx=canvas.getContext('2d');this.captionNode=caption;
    this.yaw=.55;this.pitch=.27;this.zoom=1;this.flatBlend=0;
    if(globalThis.THREE)this.camera=new THREE.OrthographicCamera(-1,1,1,-1,.01,100);
    const tile=document.createElement('canvas');tile.width=tile.height=96;
    const c=tile.getContext('2d');let seed=42;
    for(let i=0;i<1150;i++){seed=(1664525*seed+1013904223)>>>0;c.fillStyle=i%2?'#0003':'#fff4';c.fillRect(seed%96,Math.floor(seed/96)%96,1,1)}
    this.grain=this.ctx.createPattern(tile,'repeat');this.palette();
  }
  palette(){
    const css=getComputedStyle(document.documentElement);
    this.ink=css.getPropertyValue('--ink').trim()||'#f4f5f1';
    this.paper=css.getPropertyValue('--stage').trim()||'#000000';
    this.mute=css.getPropertyValue('--mute').trim()||'#8e8f8a';
    this.isLight=!document.documentElement.classList.contains('dark')||document.documentElement.classList.contains('light-reading');
    this.inkRGB=!this.isLight?'244,245,241':'23,24,22';
    this.base={ink:'#f4f5f1',paper:'#000000',mute:'#8e8f8a',inkRGB:'244,245,241'};
    this.lightness=0;
    this.shifted=new Map();
  }
  // Superpositional light and dark: on the counter, exchanging light and dark is exchanging
  // empty (○) and full (●). `lightness` 0 is the dark reading, 1 the warm-paper light reading,
  // and values between slide every tone to its opposite lightness while preserving hue.
  tone(l){
    this.lightness=l;
    if(!l){Object.assign(this,this.base);return}
    const mix=(a,b)=>a.map((v,i)=>Math.round(v+(b[i]-v)*l));
    const ink=mix([244,245,241],[23,24,22]);
    const paper=mix([0,0,0],[244,245,241]);
    const mute=mix([142,143,138],[95,96,91]);
    this.ink='rgb('+ink+')';
    this.paper='rgb('+paper+')';
    this.mute='rgb('+mute+')';
    this.inkRGB=ink.join(',');
  }
  shift(c){
    const l=this.lightness;
    if(!l||typeof c!=='string')return c;
    const key=c+'|'+Math.round(l*64);
    let out=this.shifted.get(key);
    if(out)return out;
    let r,g,b,al=1;
    const m=c.match(/^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*(?:,\s*([\d.]+)\s*)?\)$/);
    if(m){
      r=+m[1];g=+m[2];b=+m[3];al=m[4]===undefined?1:+m[4];
    }else if(/^#[0-9a-f]{8}$/i.test(c)){
      const n=parseInt(c.slice(1,7),16);r=n>>16;g=(n>>8)&255;b=n&255;al=+(parseInt(c.slice(7,9),16)/255).toFixed(3);
    }else if(/^#[0-9a-f]{6}$/i.test(c)){
      const n=parseInt(c.slice(1),16);r=n>>16;g=(n>>8)&255;b=n&255;
    }else if(/^#[0-9a-f]{4}$/i.test(c)){
      r=parseInt(c[1]+c[1],16);g=parseInt(c[2]+c[2],16);b=parseInt(c[3]+c[3],16);al=+(parseInt(c[4]+c[4],16)/255).toFixed(3);
    }else if(/^#[0-9a-f]{3}$/i.test(c)){
      r=parseInt(c[1]+c[1],16);g=parseInt(c[2]+c[2],16);b=parseInt(c[3]+c[3],16);
    }else return c;
    // Keep hue invariant; turn lightness over around mid-tone
    const hi=Math.max(r,g,b),lo=Math.min(r,g,b),mid=(hi+lo)/2,want=mid+(255-2*mid)*l;
    const f=mid>0&&mid<255?(want<=mid?want/mid:(255-want)/(255-mid)):0;
    const ch=v=>Math.round(Math.max(0,Math.min(255,mid===0||mid===255?want:(want<=mid?v*f:255-(255-v)*f))));
    out='rgba('+ch(r)+','+ch(g)+','+ch(b)+','+al+')';
    if(this.shifted.size>4000)this.shifted.clear();
    this.shifted.set(key,out);
    return out;
  }
  resolveColor(raw,useColor){
    if(raw==='paper')return this.paper;
    if(typeof raw!=='string'||raw.includes('var('))return this.ink;
    const gray=raw.match(/^rgba\(\s*127\s*,\s*127\s*,\s*127\s*,\s*([.\d]+)\s*\)$/);
    if(gray)return 'rgba('+this.inkRGB+','+gray[1]+')';
    return useColor?this.shift(raw):this.ink;
  }
  resize(){const box=this.canvas.getBoundingClientRect();this.width=Math.max(1,box.width);this.height=Math.max(1,box.height);this.dpr=Math.min(globalThis.devicePixelRatio||1,2);this.canvas.width=Math.round(this.width*this.dpr);this.canvas.height=Math.round(this.height*this.dpr)}
  draw(study,clock,phase,flags){
    const w=this.width,h=this.height,ctx=this.ctx;if(!w||!h)return;
    const isThumb=w<=240;
    const turn=clock.sample(study.period),flag=k=>Boolean(flags[k]),useColor=flag('color');
    const marks=[],captions=[],labels=[];
    const scale=Math.min(w*.345,h*.33)*(flag('camera')?this.zoom:1);
    const flat=Math.max(0,Math.min(1,this.flatBlend||0));
    const orbitYaw=(flag('camera')?this.yaw:0)*(1-flat),orbitPitch=(flag('camera')?this.pitch:0)*(1-flat);
    const yaw=study.objectOrbit?0:orbitYaw,pitch=study.objectOrbit?0:orbitPitch;
    const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
    let matrix;
    if(this.camera){
      const cam=this.camera;cam.position.set(10*sy*cp,10*sp,10*cy*cp);cam.lookAt(0,0,0);cam.updateMatrixWorld();
      matrix=cam.matrixWorldInverse.elements;
    }
    function project(p){
      const x=p[0],y=p[1],z=(p[2]||0)*(1-flat);
      if(matrix){const m=matrix;return [w/2+scale*(m[0]*x+m[4]*y+m[8]*z),h/2-scale*(m[1]*x+m[5]*y+m[9]*z),m[2]*x+m[6]*y+m[10]*z]}
      const v=sy*x+cy*z;return [w/2+scale*(cy*x-sy*z),h/2-scale*(cp*y-sp*v),cp*v+sp*y];
    }
    this.lastProject=project;
    function push(kind,pts,rawCol,size,fill,offset=0){marks.push({kind,pts,rawCol,size,fill,z:pts.reduce((a,p)=>a+p[2],0)/pts.length+offset})}

    const useOpticalField=flag('geometry')&&flag('shading');
    let fieldActive=false,shellVerts=null,fieldOpts={flipX:0,baseDist:4.05,yawSpin:0};
    const toStageZUp=(x,y,z,cf,sf,sc)=>{
      const y1=y*cf-z*sf,z1=y*sf+z*cf;
      return [x*sc,z1*sc,-y1*sc];
    };

    const api={clockValue:clock.value,scale,orbitYaw,orbitPitch,turn,turnPhase:phase,firstTurn:clock.value===0n,phase:flag('interpolate')?phase:0,t:turn+(flag('interpolate')?phase:0),
      isThumbnail:isThumb,flag,bit,hamming,
      dot:(p,r=3,c=null,filled=true)=>push('dot',[project(p)],c,Math.max(.45,r),filled,.0001),
      line:(p,q,c=null,width=1)=>{if(flag('edges'))push('line',[project(p),project(q)],c,width,false)},
      ring:(p,r,c=null,width=1)=>{if(flag('edges'))push('ring',[project(p)],c,Math.abs(r)*scale,width)},
      face:(ps,c=null)=>{if(flag('faces')&&ps.length>=3)push('face',ps.map(project),c,0,true,-.0001)},
      // Layer 3 · Dielectric Fresnel 3D Shell (falls back cleanly to Layer 1/2 wireframe ribs when Light/shading is off)
      shell:(verts,opts={})=>{
        fieldOpts={...fieldOpts,...opts};
        const field=useOpticalField?getOpticalField():null;
        if(field){
          if(!fieldActive){field.resetFrame();fieldActive=true;}
          shellVerts=verts;
        }else if(opts.fallbackWire&&flag('faces')){
          opts.fallbackWire(api);
        }
      },
      // Layer 4 · Emissive HDR SDF Capsule Filament (peels back to Layer 1 pure Euclidean vector line when Light/shading is off)
      capsule:(ax,ay,az,bx,by,bz,radPx=3.5,intensity=1,hue=0.5)=>{
        const field=useOpticalField?getOpticalField():null;
        if(field){
          if(!fieldActive){field.resetFrame();fieldActive=true;}
          field.pushCapsule(ax,ay,az,bx,by,bz,radPx,intensity,hue);
        }else if(flag('edges')){
          const cf=Math.cos(fieldOpts.flipX||0),sf=Math.sin(fieldOpts.flipX||0),sc=fieldOpts.fallbackScale||0.74;
          const p0=toStageZUp(ax,ay,az,cf,sf,sc),p1=toStageZUp(bx,by,bz,cf,sf,sc);
          push('line',[project(p0),project(p1)],fallbackHueHex(hue),Math.max(0.7,radPx*0.24),false);
        }
      },
      label:(p,text,g=1)=>{if(flag('labels')&&text&&g>.02)labels.push([project(p),text,Math.min(1,g)])},
      caption:s=>{if(flag('labels')&&s)captions.push(String(s))}
    };

    // Evaluate study geometry & physics ONCE so both sides of a superpositional crease are identical in time & space
    this.tone(0);
    if(flag('geometry'))study.draw(api);
    else{
      const bits=study.bitsAt ? study.bitsAt(turn) : study.figureAt ? [...study.figureAt(turn).word].map(Number) : [...clock.bits].reverse(),gap=Math.min(25,(w-36)/bits.length);
      bits.forEach((b,i)=>push('dot',[[w/2+(i-(bits.length-1)/2)*gap,h/2,0]],null,Math.min(7,gap*.30),b));
    }
    marks.sort((a,b)=>a.z-b.z);

    const wPx=Math.max(2,Math.round(w*this.dpr)),hPx=Math.max(2,Math.round(h*this.dpr));
    const field=fieldActive?getOpticalField():null;
    if(field){
      field.prepareScene(wPx,hPx,{
        yaw:yaw+(fieldOpts.yawSpin||0),
        pitch,
        zoom:flag('camera')?this.zoom:1,
        flipX:fieldOpts.flipX||0,
        baseDist:fieldOpts.baseDist||4.05,
        showEdges:flag('edges'),
        useColor,
      });
    }

    const paintReading=(l,fillBg)=>{
      this.tone(l);
      if(fillBg){ctx.fillStyle=this.paper;ctx.fillRect(0,0,w,h)}
      if(field){
        const glCanvas=field.composite(wPx,hPx,{
          shellVerts,
          showFaces:flag('faces'),
          useColor,
          lightness:l,
        });
        if(glCanvas)ctx.drawImage(glCanvas,0,0,wPx,hPx,0,0,w,h);
      }
      for(const m of marks){
        const col=this.resolveColor(m.rawCol,useColor);
        ctx.beginPath();ctx.strokeStyle=col;ctx.fillStyle=col;ctx.lineWidth=Math.min(8,Math.max(.4,m.size));ctx.globalAlpha=1;
        const [x,y]=m.pts[0];
        if(m.kind==='dot'){
          ctx.arc(x,y,m.size,0,Math.PI*2);
          if(!m.fill)ctx.fillStyle=this.paper;
          else if(flag('geometry')&&flag('shading')&&m.size>=3){
            const g=ctx.createRadialGradient(x-m.size*.33,y-m.size*.36,0,x,y,m.size);
            g.addColorStop(0,this.shift('#e3e3dc'));g.addColorStop(.65,col);g.addColorStop(1,col);ctx.fillStyle=g;
          }
          ctx.fill();ctx.lineWidth=.9;ctx.strokeStyle=m.fill&&col!==this.ink?this.mute:col;ctx.stroke();
          if(flag('geometry')&&flag('grain')&&m.fill&&m.size>2){ctx.fillStyle=this.grain;ctx.fill()}
        }else if(m.kind==='ring'){
          ctx.arc(x,y,m.size,0,Math.PI*2);ctx.lineWidth=m.fill||1;ctx.stroke();
        }else{
          ctx.moveTo(x,y);for(let i=1;i<m.pts.length;i++)ctx.lineTo(m.pts[i][0],m.pts[i][1]);
          if(m.kind==='face'){ctx.closePath();ctx.globalAlpha=study.profile?1:.27;ctx.fill();ctx.globalAlpha=1}else ctx.stroke();
        }
      }
      if(labels.length){
        ctx.save();ctx.globalAlpha=1;ctx.textAlign='center';ctx.textBaseline='middle';
        const fSize=Math.max(10,Math.min(16,scale*.066)),lineH=fSize*1.3,placed=[];
        ctx.font=fSize+'px Raleway, sans-serif';ctx.fillStyle=this.ink;
        for(const [[x0,y],text,g] of labels){
          if(g<1)ctx.font=(fSize*g)+'px Raleway, sans-serif';
          const half=ctx.measureText(text).width/2+4,x=Math.max(half,Math.min(w-half,x0));
          let at=y;
          for(const step of [0,1,-1,2,-2,3,-3]){
            at=y+step*lineH;
            if(!placed.some(b=>Math.abs(b[0]-x)<b[2]+half&&Math.abs(b[1]-at)<lineH))break;
          }
          placed.push([x,at,half]);
          ctx.fillText(text,x,at);
          if(g<1)ctx.font=fSize+'px Raleway, sans-serif';
        }
        ctx.restore();
      }
    };

    ctx.setTransform(this.dpr,0,0,this.dpr,0,0);
    ctx.clearRect(0,0,w,h);

    const L=this.light;
    const mode=L?.mode||'dark';
    if(mode==='crease'&&!isThumb){
      // Both readings at once on either side of one rotatable mirror crease through (w/2, h/2)
      const dx=Math.cos(L.angle),dy=-Math.sin(L.angle),R=w+h,cx=w/2,cy=h/2;
      for(const side of [0,1]){
        const s=side?1:-1;
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(cx-dx*R,cy-dy*R);
        ctx.lineTo(cx+dx*R,cy+dy*R);
        ctx.lineTo(cx+dx*R+s*dy*2*R,cy+dy*R-s*dx*2*R);
        ctx.lineTo(cx-dx*R+s*dy*2*R,cy-dy*R-s*dx*2*R);
        ctx.closePath();
        ctx.clip();
        paintReading(side,true);
        ctx.restore();
      }
      // Subtle 1px fold seam along the crease
      ctx.save();
      ctx.strokeStyle='rgba(127,127,127,0.28)';
      ctx.lineWidth=1;
      ctx.beginPath();
      ctx.moveTo(cx-dx*R,cy-dy*R);
      ctx.lineTo(cx+dx*R,cy+dy*R);
      ctx.stroke();
      ctx.restore();
      this.tone(0);
    }else if(mode==='crease'&&isThumb){
      // Borderless thumbnail constellation split across the same crease angle (zero tile box!)
      const dx=Math.cos(L.angle),dy=-Math.sin(L.angle),R=w+h,cx=w/2,cy=h/2;
      for(const side of [0,1]){
        const s=side?1:-1;
        ctx.save();
        ctx.beginPath();
        if(side){
          // Soft circular aperture on light half so floating constellations stay box-free on #library
          ctx.arc(cx,cy,w*0.44,0,Math.PI*2);
          ctx.clip();
          ctx.beginPath();
        }
        ctx.moveTo(cx-dx*R,cy-dy*R);
        ctx.lineTo(cx+dx*R,cy+dy*R);
        ctx.lineTo(cx+dx*R+s*dy*2*R,cy+dy*R-s*dx*2*R);
        ctx.lineTo(cx-dx*R+s*dy*2*R,cy-dy*R-s*dx*2*R);
        ctx.closePath();
        ctx.clip();
        paintReading(side,side===1);
        ctx.restore();
      }
      this.tone(0);
    }else{
      const l=mode==='light'?1:mode==='dial'?Math.max(0,Math.min(1,L.value)):0;
      paintReading(l,!isThumb&&l>0);
      this.tone(0);
    }

    const caption=captions.join('\n');
    if(this.captionNode.textContent!==caption)this.captionNode.textContent=caption;
  }
  projectPoint(p){return this.lastProject?this.lastProject(p):[this.width/2,this.height/2,0]}
}
