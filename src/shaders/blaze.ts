import { ShaderMaterial } from "@babylonjs/core/Materials/shaderMaterial";
import type { Scene } from "../engine/tools";

// Fire streaming off the blade. u runs from guard to tip and v is the age of
// the sample. Vertex colour carries how fast that part of the edge was moving.
const glsl = {
  vertexSource: `precision highp float;
attribute vec3 position;attribute vec2 uv;attribute vec4 color;
uniform mat4 worldViewProjection;
varying vec2 at;varying float pace;
void main(){at=uv;pace=color.r;gl_Position=worldViewProjection*vec4(position,1.);}`,
  fragmentSource: `precision highp float;
varying vec2 at;varying float pace;uniform float clockTime;uniform float gain;
float seed(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(seed(i),seed(i+vec2(1.,0.)),f.x),mix(seed(i+vec2(0.,1.)),seed(i+vec2(1.,1.)),f.x),f.y);
}
void main(){
 float s=at.x,a=at.y;
 float sway=noise(vec2(s*4.,a*3.-clockTime*2.1))-.5;
 float tongue=noise(vec2(s*8.5+sway*2.2,a*2.6-clockTime*3.4));
 float wisp=noise(vec2(s*19.+sway*3.,a*5.-clockTime*5.2));
 float streak=noise(vec2(s*46.,a*2.1-clockTime*.9));
 float fire=smoothstep(a*.98,a*.98+.34,tongue*.72+wisp*.36);
 float sweep=smoothstep(a*.6,a*.6+.6,streak*.62+.4*smoothstep(.25,1.,s));
 float rim=smoothstep(.87,.99,s)*(1.-smoothstep(.99,1.,s));
 float body=mix(fire*.8,sweep*.82+rim*1.5,pace);
 // Fast parts thin out towards the tip, so the loop reads as one stroke.
 float stroke=smoothstep(a*.86,a*.86+.34,s)*smoothstep(0.,.07,s);
 float fade=mix(pow(1.-a,2.1)*smoothstep(0.,.07,s),(1.-smoothstep(.2,1.,a))*stroke,pace);
 float heat=body*fade*mix(.9,1.32,pace);
 float core=smoothstep(.62,1.4,heat)*(1.-.8*smoothstep(.1,.5,a)*pace);
 vec3 tint=vec3(1.,.085,.04)*heat+vec3(.5,.36,.2)*core+vec3(.1,.45,.5)*core*core*pace;
 // Cover some of the mist behind it, or the stroke bleaches against the sky.
 gl_FragColor=vec4(tint,clamp(heat,0.,1.)*mix(.25,.72,pace))*gain;
}`,
};
const wgsl = {
  vertexSource: `attribute position:vec3f;attribute uv:vec2f;attribute color:vec4f;
uniform worldViewProjection:mat4x4f;
varying at:vec2f;varying pace:f32;
@vertex fn main(input:VertexInputs)->FragmentInputs{
 vertexOutputs.at=vertexInputs.uv;vertexOutputs.pace=vertexInputs.color.r;
 vertexOutputs.position=uniforms.worldViewProjection*vec4f(vertexInputs.position,1.0);
}`,
  fragmentSource: `varying at:vec2f;varying pace:f32;uniform clockTime:f32;uniform gain:f32;
fn seed(p:vec2f)->f32{return fract(sin(dot(p,vec2f(127.1,311.7)))*43758.5453);}
fn noise(p:vec2f)->f32{
 let i=floor(p);var f=fract(p);f=f*f*(vec2f(3.0)-2.0*f);
 return mix(mix(seed(i),seed(i+vec2f(1.0,0.0)),f.x),mix(seed(i+vec2f(0.0,1.0)),seed(i+vec2f(1.0,1.0)),f.x),f.y);
}
@fragment fn main(input:FragmentInputs)->FragmentOutputs{
 let s=fragmentInputs.at.x;let a=fragmentInputs.at.y;let pace=fragmentInputs.pace;
 let t=uniforms.clockTime;
 let sway=noise(vec2f(s*4.0,a*3.0-t*2.1))-0.5;
 let tongue=noise(vec2f(s*8.5+sway*2.2,a*2.6-t*3.4));
 let wisp=noise(vec2f(s*19.0+sway*3.0,a*5.0-t*5.2));
 let streak=noise(vec2f(s*46.0,a*2.1-t*0.9));
 let fire=smoothstep(a*0.98,a*0.98+0.34,tongue*0.72+wisp*0.36);
 let sweep=smoothstep(a*0.6,a*0.6+0.6,streak*0.62+0.4*smoothstep(0.25,1.0,s));
 let rim=smoothstep(0.87,0.99,s)*(1.0-smoothstep(0.99,1.0,s));
 let body=mix(fire*0.8,sweep*0.82+rim*1.5,pace);
 // Fast parts thin out towards the tip, so the loop reads as one stroke.
 let left=max(0.0,1.0-a);
 let stroke=smoothstep(a*0.86,a*0.86+0.34,s)*smoothstep(0.0,0.07,s);
 let fade=mix(pow(left,2.1)*smoothstep(0.0,0.07,s),(1.0-smoothstep(0.2,1.0,a))*stroke,pace);
 let heat=body*fade*mix(0.9,1.32,pace);
 let core=smoothstep(0.62,1.4,heat)*(1.0-0.8*smoothstep(0.1,0.5,a)*pace);
 let tint=vec3f(1.0,0.085,0.04)*heat+vec3f(0.5,0.36,0.2)*core+vec3f(0.1,0.45,0.5)*core*core*pace;
 // Cover some of the mist behind it, or the stroke bleaches against the sky.
 fragmentOutputs.color=vec4f(tint,clamp(heat,0.0,1.0)*mix(0.25,0.72,pace))*uniforms.gain;
}`,
};
export function blaze(scene: Scene) {
  const gpu = scene.getEngine().isWebGPU;
  const material = new ShaderMaterial(
    "burning edge",
    scene,
    gpu ? wgsl : glsl,
    {
      attributes: ["position", "uv", "color"],
      uniforms: ["worldViewProjection", "clockTime", "gain"],
      shaderLanguage: gpu ? 1 : 0,
      needAlphaBlending: true,
    },
  );
  material.alphaMode = 7;
  material.backFaceCulling = false;
  material.disableDepthWrite = true;
  return material;
}
