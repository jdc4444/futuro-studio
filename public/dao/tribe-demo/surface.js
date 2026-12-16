import { MRA_GEOM } from '../mra-geom.js';

const vertexShader = `#version 300 es
precision highp float;
layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
uniform vec3 center;
uniform mat3 camera;
uniform vec2 extent;
uniform int faceCount, frame;
uniform bool vessels;
uniform highp sampler2D colors;
out vec3 viewNormal;
flat out vec3 tint;
void main() {
  vec3 view = camera * (position - center);
  gl_Position = vec4(view.xy / extent, -view.z / 180.0, 1.0);
  viewNormal = camera * normal;
  if (!vessels) {
    int pixel = frame * faceCount + gl_VertexID / 3;
    int width = textureSize(colors, 0).x;
    tint = texelFetch(colors, ivec2(pixel % width, pixel / width), 0).rgb;
  }
}`;

const fragmentShader = `#version 300 es
precision highp float;
uniform bool vessels;
in vec3 viewNormal;
flat in vec3 tint;
out vec4 color;
void main() {
  if (vessels) {
    color = vec4(0.66, 0.77, 0.82, 0.38);
  } else {
    float light = max(dot(normalize(viewNormal), normalize(vec3(-0.4, 0.65, 0.8))), 0.0);
    color = vec4(tint * (0.59 + 0.43 * light), 1.0);
  }
}`;

function makeProgram(gl) {
  const program = gl.createProgram();
  for (const [kind, source] of [[gl.VERTEX_SHADER, vertexShader], [gl.FRAGMENT_SHADER, fragmentShader]]) {
    const shader = gl.createShader(kind);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
  return program;
}

function vertexArray(gl, data, withNormals) {
  const array = gl.createVertexArray();
  gl.bindVertexArray(array);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, withNormals ? 24 : 12, 0);
  if (withNormals) {
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12);
  }
  return array;
}

export function makeSurface(gl, meta, geometry, predictions) {
  const atlasWidth = 1024;
  const atlasHeight = meta.faces * meta.frames / atlasWidth;
  const entries = meta.faces * 3;
  if (geometry.byteLength !== meta.vertices * 24 + entries * 2 ||
      predictions.byteLength !== meta.frames * meta.faces * 3 || !Number.isInteger(atlasHeight)) {
    throw new Error('Incompatible cortical surface and prediction archive');
  }

  const points = new Float32Array(geometry, 0, meta.vertices * 6);
  const indices = new Uint16Array(geometry, points.byteLength);
  // Duplicate shared corners once so all three vertices can look up their original face color.
  const triangles = new Float32Array(entries * 6);
  for (let i = 0; i < entries; i++) {
    const offset = indices[i] * 6;
    for (let k = 0; k < 6; k++) triangles[i * 6 + k] = points[offset + k];
  }
  const cortex = vertexArray(gl, triangles, true);
  const lines = [];
  for (const path of MRA_GEOM.vessels) {
    for (let i = 1; i < path.length; i++) lines.push(...path[i - 1], ...path[i]);
  }
  const arteries = vertexArray(gl, new Float32Array(lines), false);
  const program = makeProgram(gl);
  const uniform = Object.fromEntries(['frame', 'faceCount', 'center', 'camera', 'extent', 'colors', 'vessels']
    .map(name => [name, gl.getUniformLocation(program, name)]));
  gl.useProgram(program);
  gl.uniform1i(uniform.faceCount, meta.faces);
  gl.uniform3fv(uniform.center, meta.center);
  gl.uniform1i(uniform.colors, 0);
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB8, atlasWidth, atlasHeight, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array(predictions));
  if (gl.getError() !== gl.NO_ERROR) throw new Error('GPU upload failed');

  return function draw(frame, yaw, pitch, showVessels) {
    const {canvas} = gl;
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round(canvas.clientWidth * scale));
    const h = Math.max(1, Math.round(canvas.clientHeight * scale));
    if (w !== canvas.width || h !== canvas.height) {
      canvas.width = w;
      canvas.height = h;
    }
    gl.viewport(0, 0, w, h);
    gl.clearColor(16/255, 19/255, 21/255, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const sy = Math.sin(yaw), cy = Math.cos(yaw), sp = Math.sin(pitch), cp = Math.cos(pitch);
    // RAS millimeters. The columns project each anatomical axis into camera space.
    gl.uniformMatrix3fv(uniform.camera, false, [-cy, -sy*sp, sy*cp, sy, -cy*sp, cy*cp, 0, cp, sp]);
    const halfHeight = Math.max(78 + 26 * Math.abs(sp), 106 * h / w);
    gl.uniform2f(uniform.extent, halfHeight * w / h, halfHeight);
    gl.uniform1i(uniform.frame, frame);
    gl.uniform1i(uniform.vessels, false);
    gl.enable(gl.DEPTH_TEST);
    gl.bindVertexArray(cortex);
    gl.drawArrays(gl.TRIANGLES, 0, entries);
    if (showVessels) {
      gl.uniform1i(uniform.vessels, true);
      gl.disable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.bindVertexArray(arteries);
      gl.drawArrays(gl.LINES, 0, lines.length / 3);
      gl.disable(gl.BLEND);
    }
  };
}
