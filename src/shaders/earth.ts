// A night-side globe with a thin atmospheric rim and a warmer sunrise edge.
export const glsl = {
  vertexSource: `precision highp float;
attribute vec3 position; attribute vec2 uv;
uniform mat4 worldViewProjection; uniform mat4 world;
varying vec3 point; varying vec3 norm; varying vec2 coords;
void main(){
 point=(world*vec4(position,1.)).xyz;
 norm=(world*vec4(position,0.)).xyz;
 coords=uv;
 gl_Position=worldViewProjection*vec4(position,1.);
}`,
  fragmentSource: `precision highp float;
varying vec3 point; varying vec3 norm; varying vec2 coords;
uniform vec3 eye; uniform sampler2D night;
void main(){
 vec3 n=normalize(norm);
 vec3 pix=texture2D(night,coords).rgb;
 float edge=1.-clamp(dot(n,normalize(eye-point)),0.,1.);
 float facing=dot(n,normalize(vec3(.7,.6,.1)));
 float sunlight=smoothstep(.25,1.,facing);
 vec3 tint=mix(vec3(.18,.39,.78),vec3(1.,.32,.085),sunlight);
 vec3 lit=pix*vec3(1.4,1.33,1.44)+vec3(.011,.016,.032);
 vec3 color=lit*(1.-.52*edge)+tint*(pow(edge,3.2)*.93+pow(edge,1.5)*sunlight*.62);
 gl_FragColor=vec4(color,1.);
}`,
};
export const wgsl = {
  vertexSource: `attribute position:vec3f; attribute uv:vec2f;
uniform worldViewProjection:mat4x4f; uniform world:mat4x4f;
varying point:vec3f; varying norm:vec3f; varying coords:vec2f;
@vertex fn main(input:VertexInputs)->FragmentInputs{
 vertexOutputs.point=(uniforms.world*vec4f(input.position,1.0)).xyz;
 vertexOutputs.norm=(uniforms.world*vec4f(input.position,0.0)).xyz;
 vertexOutputs.coords=input.uv;
 vertexOutputs.position=uniforms.worldViewProjection*vec4f(input.position,1.0);
}`,
  fragmentSource: `uniform eye:vec3f;
varying point:vec3f; varying norm:vec3f; varying coords:vec2f;
var nightSampler:sampler; var night:texture_2d<f32>;
@fragment fn main(input:FragmentInputs)->FragmentOutputs{
 let n=normalize(input.norm);
 let pix=textureSample(night,nightSampler,input.coords).rgb;
 let edge=1.0-clamp(dot(n,normalize(uniforms.eye-input.point)),0.0,1.0);
 let facing=dot(n,normalize(vec3f(0.7,0.6,0.1)));
 let sunlight=smoothstep(0.25,1.0,facing);
 let tint=mix(vec3f(0.18,0.39,0.78),vec3f(1.0,0.32,0.085),sunlight);
 let lit=pix*vec3f(1.4,1.33,1.44)+vec3f(0.011,0.016,0.032);
 let color=lit*(1.0-0.52*edge)+tint*(pow(edge,3.2)*0.93+pow(edge,1.5)*sunlight*0.62);
 fragmentOutputs.color=vec4f(color,1.0);
}`,
};
