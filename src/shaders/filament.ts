// Additive radial falloff around the opaque tube. Use native shader languages on both backends.
export const glsl = {
  vertexSource: `precision highp float;
attribute vec3 position; attribute vec3 normal;
uniform mat4 worldViewProjection;
varying vec3 point; varying vec3 norm;
void main(){point=position;norm=normal;gl_Position=worldViewProjection*vec4(position,1.); }`,
  fragmentSource: `precision highp float;
uniform vec3 eye; uniform float gain;
varying vec3 point; varying vec3 norm;
void main(){
 vec3 v=eye-point;float a=abs(dot(normalize(norm),normalize(v)));
 float fade=1.-smoothstep(13.,28.,length(v));
 gl_FragColor=vec4(1.,.028,.008, pow(a,5.)*gain*fade*.91);
}`,
};
export const wgsl = {
  vertexSource: `attribute position: vec3f; attribute normal: vec3f;
uniform worldViewProjection: mat4x4f;
varying point: vec3f; varying norm: vec3f;
@vertex fn main(input: VertexInputs)->FragmentInputs{
 vertexOutputs.point=input.position;vertexOutputs.norm=input.normal;
 vertexOutputs.position=uniforms.worldViewProjection*vec4f(input.position,1.0);
}`,
  fragmentSource: `uniform eye: vec3f; uniform gain: f32;
varying point: vec3f; varying norm: vec3f;
@fragment fn main(input: FragmentInputs)->FragmentOutputs{
 let v=uniforms.eye-input.point;
 let a=abs(dot(normalize(input.norm),normalize(v)));
 let fade=1.0-smoothstep(13.0,28.0,length(v));
 fragmentOutputs.color=vec4f(1.0,0.028,0.008,pow(a,5.0)*uniforms.gain*fade*0.91);
}`,
};
