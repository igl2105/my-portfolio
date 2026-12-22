// Plumage lit by the sunrise ahead, a cold sky behind and the red glow below.
// UVs run across the vane (-1 to 1, shaft at 0) and along the quill. Colour
// alpha is how much sunlight a vane lets through where nothing overlaps it.
export const glsl = {
  vertexSource: `precision highp float;
attribute vec3 position; attribute vec3 normal; attribute vec2 uv; attribute vec4 color;
#ifdef INSTANCES
attribute vec4 world0; attribute vec4 world1; attribute vec4 world2; attribute vec4 world3;
#endif
#ifdef INSTANCESCOLOR
attribute vec4 instanceColor;
#endif
uniform mat4 world; uniform mat4 viewProjection;
varying vec3 point; varying vec3 norm; varying vec3 quill; varying vec2 vane; varying vec4 tint;
void main(){
  mat4 pose=world;
#ifdef INSTANCES
  pose=world*mat4(world0,world1,world2,world3);
#endif
  mat3 m=mat3(pose);
  vec4 at=pose*vec4(position,1.);
  point=at.xyz;
  norm=m*(normal/vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2])));
  quill=m[2];
  vane=uv;
  tint=color;
#ifdef INSTANCESCOLOR
  tint*=instanceColor;
#endif
  gl_Position=viewProjection*at;
}`,
  fragmentSource: `precision highp float;
uniform vec3 eye; uniform vec4 sun; uniform vec4 lamp;
varying vec3 point; varying vec3 norm; varying vec3 quill; varying vec2 vane; varying vec4 tint;
void main(){
  vec3 v=eye-point;float depth=length(v);v/=depth;
  vec3 n=normalize(norm);
  n*=dot(n,v)<0.?-1.:1.;
  float side=abs(vane.x);
  float phase=vane.y*300.-side*54.;
  float close=1.-smoothstep(.5,2.2,fwidth(phase));
  float barb=sin(phase)*close*step(.001,side);
  n=normalize(n+normalize(quill)*barb*.16);
  float facing=dot(n,sun.xyz),ahead=max(0.,-dot(v,sun.xyz));
  float edge=1.-clamp(dot(n,v),0.,1.);
  vec3 base=tint.rgb*(1.+.1*barb);
  vec3 key=normalize(vec3(-.42,.8,-.44));
  float top=max(0.,dot(n,key));
  float gloss=pow(max(0.,dot(n,normalize(key+v))),26.);
  vec3 sky=mix(vec3(.3,.052,.03)*lamp.y,vec3(.16,.175,.225),n.y*.5+.5);
  vec3 light=base*(sky+vec3(.95,.97,1.06)*top*lamp.x+vec3(.2,.21,.26)*(1.-edge));
  light+=vec3(.62,.65,.74)*gloss*(.07+.4*base.g)*lamp.x;
  light+=base*vec3(1.,.5,.24)*max(0.,facing)*sun.w*1.5;
  light+=vec3(1.,.27,.085)*max(0.,-facing)*tint.a*(.22+.78*ahead*ahead)*sun.w;
  light+=vec3(1.,.4,.17)*pow(edge,4.5)*smoothstep(-.3,.8,facing)*(.24+base.g)*sun.w;
  gl_FragColor=vec4(mix(light,vec3(.36,.1,.075),lamp.z*smoothstep(7.,46.,depth)),1.);
}`,
};
export const wgsl = {
  vertexSource: `attribute position:vec3f; attribute normal:vec3f; attribute uv:vec2f; attribute color:vec4f;
#ifdef INSTANCES
attribute world0:vec4f; attribute world1:vec4f; attribute world2:vec4f; attribute world3:vec4f;
#endif
#ifdef INSTANCESCOLOR
attribute instanceColor:vec4f;
#endif
uniform world:mat4x4f; uniform viewProjection:mat4x4f;
varying point:vec3f; varying norm:vec3f; varying quill:vec3f; varying vane:vec2f; varying tint:vec4f;
@vertex fn main(input:VertexInputs)->FragmentInputs{
  var pose=uniforms.world;
#ifdef INSTANCES
  pose=uniforms.world*mat4x4f(vertexInputs.world0,vertexInputs.world1,vertexInputs.world2,vertexInputs.world3);
#endif
  let m=mat3x3f(pose[0].xyz,pose[1].xyz,pose[2].xyz);
  let at=pose*vec4f(vertexInputs.position,1.0);
  vertexOutputs.point=at.xyz;
  vertexOutputs.norm=m*(vertexInputs.normal/vec3f(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2])));
  vertexOutputs.quill=m[2];
  vertexOutputs.vane=vertexInputs.uv;
  var shade=vertexInputs.color;
#ifdef INSTANCESCOLOR
  shade*=vertexInputs.instanceColor;
#endif
  vertexOutputs.tint=shade;
  vertexOutputs.position=uniforms.viewProjection*at;
}`,
  fragmentSource: `uniform eye:vec3f; uniform sun:vec4f; uniform lamp:vec4f;
varying point:vec3f; varying norm:vec3f; varying quill:vec3f; varying vane:vec2f; varying tint:vec4f;
@fragment fn main(input:FragmentInputs)->FragmentOutputs{
  let sun=uniforms.sun;let lamp=uniforms.lamp;let tint=fragmentInputs.tint;
  let away=uniforms.eye-fragmentInputs.point;
  let depth=length(away);let v=away/depth;
  var n=normalize(fragmentInputs.norm);
  n*=select(1.0,-1.0,dot(n,v)<0.0);
  let side=abs(fragmentInputs.vane.x);
  let phase=fragmentInputs.vane.y*300.0-side*54.0;
  let close=1.0-smoothstep(0.5,2.2,fwidth(phase));
  let barb=sin(phase)*close*step(0.001,side);
  n=normalize(n+normalize(fragmentInputs.quill)*barb*0.16);
  let facing=dot(n,sun.xyz);let ahead=max(0.0,-dot(v,sun.xyz));
  let edge=1.0-clamp(dot(n,v),0.0,1.0);
  let base=tint.rgb*(1.0+0.1*barb);
  let key=normalize(vec3f(-0.42,0.8,-0.44));
  let top=max(0.0,dot(n,key));
  let gloss=pow(max(0.0,dot(n,normalize(key+v))),26.0);
  let sky=mix(vec3f(0.3,0.052,0.03)*lamp.y,vec3f(0.16,0.175,0.225),n.y*0.5+0.5);
  var light=base*(sky+vec3f(0.95,0.97,1.06)*top*lamp.x+vec3f(0.2,0.21,0.26)*(1.0-edge));
  light+=vec3f(0.62,0.65,0.74)*gloss*(0.07+0.4*base.g)*lamp.x;
  light+=base*vec3f(1.0,0.5,0.24)*max(0.0,facing)*sun.w*1.5;
  light+=vec3f(1.0,0.27,0.085)*max(0.0,-facing)*tint.a*(0.22+0.78*ahead*ahead)*sun.w;
  light+=vec3f(1.0,0.4,0.17)*pow(edge,4.5)*smoothstep(-0.3,0.8,facing)*(0.24+base.g)*sun.w;
  fragmentOutputs.color=vec4f(mix(light,vec3f(0.36,0.1,0.075),lamp.z*smoothstep(7.0,46.0,depth)),1.0);
}`,
};
