#version 300 es
precision highp float;
precision highp int;
precision highp sampler2D;
precision highp sampler3D;
//! world
out vec2 vP;void main(){vP=vec2(gl_VertexID&1,gl_VertexID>>1)*2.;gl_Position=vec4(vP*2.-1.,0,1);}
