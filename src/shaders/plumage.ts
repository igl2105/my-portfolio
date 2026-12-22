// UVs encode the attachment along the quill and distance to the barb tip.
// Keep each root attached while the wind flexes the tips. On exit, release
// individual strands toward the next scene along the camera's travel axis.
export const glsl = {
  vertexSource: `precision highp float;
attribute vec3 position; attribute vec2 uv; attribute vec4 color;
uniform mat4 worldViewProjection; uniform vec4 motion;
varying vec3 tint;
void main(){
  vec3 point=position;
  float u=uv.x,v=uv.y,seed=color.w;
  float wind=sin(2.3*motion.x-10.*u-1.7*v)+0.22*sin(27.*u+motion.x*3.8);
  float loose=1.-smoothstep(.14,.34,u);
  point.z+=v*v*(.13+.23*loose)*wind;
  point.y+=v*v*(.026+.09*loose)*wind;
  float fly=smoothstep(.02+.52*seed,.7+.3*seed,motion.z);
  point+=fly*vec3(-2.+sin(57.*seed)*2.,2.8*cos(38.*seed),6.+9.*seed+4.*v);
  float wave=motion.y-u-.18*v;
  float light=exp(-145.*wave*wave)*motion.w*(.24+.76*seed)*(1.-.84*v);
  tint=color.rgb*(.94+.16*wind)+vec3(1.,.135,.035)*(light+.145*exp(-9.*v));
  tint=mix(tint,vec3(.97,.16,.04)*(.35+.65*seed),fly);
  if(fly>.9)point=vec3(0.);
  gl_Position=worldViewProjection*vec4(point,1.);
}`,
  fragmentSource: `precision highp float;
varying vec3 tint;
void main(){gl_FragColor=vec4(tint,1.);}`,
};
export const wgsl = {
  vertexSource: `attribute position:vec3f; attribute uv:vec2f; attribute color:vec4f;
uniform worldViewProjection:mat4x4f; uniform motion:vec4f;
varying tint:vec3f;
@vertex fn main(input:VertexInputs)->FragmentInputs{
  var point=input.position;
  let u=input.uv.x;let v=input.uv.y;let seed=input.color.w;
  let motion=uniforms.motion;
  let wind=sin(2.3*motion.x-10.0*u-1.7*v)+0.22*sin(27.0*u+motion.x*3.8);
  let loose=1.0-smoothstep(0.14,0.34,u);
  point.z+=v*v*(0.13+0.23*loose)*wind;
  point.y+=v*v*(0.026+0.09*loose)*wind;
  let fly=smoothstep(0.02+0.52*seed,0.7+0.3*seed,motion.z);
  point+=fly*vec3f(-2.0+sin(57.0*seed)*2.0,2.8*cos(38.0*seed),6.0+9.0*seed+4.0*v);
  let wave=motion.y-u-0.18*v;
  let light=exp(-145.0*wave*wave)*motion.w*(0.24+0.76*seed)*(1.0-0.84*v);
  let shade=input.color.rgb*(0.94+0.16*wind)+vec3f(1.0,0.135,0.035)*(light+0.145*exp(-9.0*v));
  vertexOutputs.tint=mix(shade,vec3f(0.97,0.16,0.04)*(0.35+0.65*seed),fly);
  if(fly>0.9){point=vec3f(0.0);}
  vertexOutputs.position=uniforms.worldViewProjection*vec4f(point,1.0);
}`,
  fragmentSource: `varying tint:vec3f;
@fragment fn main(input:FragmentInputs)->FragmentOutputs{
  fragmentOutputs.color=vec4f(input.tint,1.0);
}`,
};
