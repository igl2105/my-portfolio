// Cloud scraps streaming past the camera. Each quad carries a seed in its
// position (x, y, phase) and its size, turn, pace and weight in its colour.
export const glsl = {
  vertexSource: `precision highp float;
attribute vec3 position; attribute vec2 uv; attribute vec4 color;
uniform mat4 viewProjection; uniform vec4 eye;
varying vec2 coords; varying vec3 ray; varying float mist;
void main(){
  float z=46.-mod(eye.w*(6.5+3.*color.z)+position.z*46.,46.);
  vec2 q=(uv-.5)*vec2(2.1,1.)*color.x;
  float c=cos(color.y),s=sin(color.y);
  ray=vec3(position.xy+vec2(q.x*c-q.y*s,q.x*s+q.y*c),z);
  coords=uv;
  mist=color.w*smoothstep(1.,9.,z)*(1.-smoothstep(27.,46.,z));
  gl_Position=viewProjection*vec4(eye.xyz+ray,1.);
}`,
  fragmentSource: `precision highp float;
uniform sampler2D puff; uniform vec4 sun;
varying vec2 coords; varying vec3 ray; varying float mist;
void main(){
  float near=pow(max(0.,dot(normalize(ray),sun.xyz)),70.);
  float a=texture2D(puff,coords).r*(1.-smoothstep(.2,.5,length(coords-.5)));
  gl_FragColor=vec4(mix(vec3(.27,.135,.145),vec3(.95,.38,.16),near),a*mist*sun.w);
}`,
};
export const wgsl = {
  vertexSource: `attribute position:vec3f; attribute uv:vec2f; attribute color:vec4f;
uniform viewProjection:mat4x4f; uniform eye:vec4f;
varying coords:vec2f; varying ray:vec3f; varying mist:f32;
@vertex fn main(input:VertexInputs)->FragmentInputs{
  let seed=vertexInputs.color;
  let z=46.0-(uniforms.eye.w*(6.5+3.0*seed.z)+vertexInputs.position.z*46.0)%46.0;
  let q=(vertexInputs.uv-vec2f(0.5))*vec2f(2.1,1.0)*seed.x;
  let c=cos(seed.y);let s=sin(seed.y);
  let ray=vec3f(vertexInputs.position.xy+vec2f(q.x*c-q.y*s,q.x*s+q.y*c),z);
  vertexOutputs.ray=ray;
  vertexOutputs.coords=vertexInputs.uv;
  vertexOutputs.mist=seed.w*smoothstep(1.0,9.0,z)*(1.0-smoothstep(27.0,46.0,z));
  vertexOutputs.position=uniforms.viewProjection*vec4f(uniforms.eye.xyz+ray,1.0);
}`,
  fragmentSource: `var puffSampler:sampler; var puff:texture_2d<f32>; uniform sun:vec4f;
varying coords:vec2f; varying ray:vec3f; varying mist:f32;
@fragment fn main(input:FragmentInputs)->FragmentOutputs{
  let coords=fragmentInputs.coords;
  let near=pow(max(0.0,dot(normalize(fragmentInputs.ray),uniforms.sun.xyz)),70.0);
  let a=textureSample(puff,puffSampler,coords).r*(1.0-smoothstep(0.2,0.5,length(coords-vec2f(0.5))));
  fragmentOutputs.color=vec4f(mix(vec3f(0.27,0.135,0.145),vec3f(0.95,0.38,0.16),near),a*fragmentInputs.mist*uniforms.sun.w);
}`,
};
