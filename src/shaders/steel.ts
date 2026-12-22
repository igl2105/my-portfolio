import { ShaderMaterial } from "@babylonjs/core/Materials/shaderMaterial";
import type { Scene } from "../engine/tools";

// The pale strip of sky and the hot edge of the blade act as strip lights.
// Vertex alpha stores a specular weight, including zero for cloth.
const glsl = {
  vertexSource: `precision highp float;
attribute vec3 position,normal;attribute vec4 color;
uniform mat4 world,worldViewProjection;
varying vec4 tint; varying vec3 n,point;
void main(){
 tint=color;n=mat3(world)*normal;point=(world*vec4(position,1.)).xyz;
 gl_Position=worldViewProjection*vec4(position,1.);
}`,
  fragmentSource: `precision highp float;
varying vec4 tint;varying vec3 n,point;uniform vec3 eye;uniform float heat;
void main(){
 vec3 v=normalize(eye-point), N=normalize(n);
 N=faceforward(N,-v,N);
 vec3 r=reflect(-v,N);
 float edge=pow(1.-max(0.,dot(N,v)),3.);
 float light=max(0.,dot(N,vec3(-.42,.83,-.37)));
 float sky=pow(max(0.,dot(r,vec3(.61,.76,.219))),10.);
 float band=pow(max(0.,1.-abs(r.y-.54)),17.);
 float glint=pow(max(0.,dot(r,vec3(-.87,.437,-.228))),36.);
 float red=max(0.,dot(N,vec3(-.78,-.54,-.31)));
 float scratch=fract(52.982*fract(dot(point,vec3(53.33,171.51,337.46))));
 vec3 metal=tint.rgb*(.34+light*.99+N.y*.14+.23*scratch);
 metal+=vec3(.75,.86,1.)*(sky*.65+band*.53+glint*.8+edge*(.46+.32*N.y))*(.14+tint.a);
 metal+=vec3(1.,.062,.024)*pow(red,3.)*(.1+heat*.46)*(.14+tint.a);
 gl_FragColor=vec4(metal,1.);
}`,
};
const wgsl = {
  vertexSource: `attribute position:vec3f;attribute normal:vec3f;attribute color:vec4f;
uniform world:mat4x4f;uniform worldViewProjection:mat4x4f;
varying tint:vec4f;varying n:vec3f;varying point:vec3f;
@vertex fn main(input:VertexInputs)->FragmentInputs{
 vertexOutputs.tint=input.color;
 vertexOutputs.n=(uniforms.world*vec4f(input.normal,0.0)).xyz;
 vertexOutputs.point=(uniforms.world*vec4f(input.position,1.0)).xyz;
 vertexOutputs.position=uniforms.worldViewProjection*vec4f(input.position,1.0);
}`,
  fragmentSource: `varying tint:vec4f;varying n:vec3f;varying point:vec3f;uniform eye:vec3f;uniform heat:f32;
@fragment fn main(input:FragmentInputs)->FragmentOutputs{
 let tint=input.tint;
 let v=normalize(uniforms.eye-input.point);
 let N=faceForward(normalize(input.n),-v,input.n);
 let r=reflect(-v,N);
 let edge=pow(max(0.0,1.0-max(0.0,dot(N,v))),3.0);
 let light=max(0.0,dot(N,vec3f(-0.42,0.83,-0.37)));
 let sky=pow(max(0.0,dot(r,vec3f(0.61,0.76,0.219))),10.0);
 let band=pow(max(0.0,1.0-abs(r.y-0.54)),17.0);
 let glint=pow(max(0.0,dot(r,vec3f(-0.87,0.437,-0.228))),36.0);
 let red=max(0.0,dot(N,vec3f(-0.78,-0.54,-0.31)));
 let scratch=fract(52.982*fract(dot(input.point,vec3f(53.33,171.51,337.46))));
 var metal=tint.rgb*(0.34+light*0.99+N.y*0.14+0.23*scratch);
 metal+=vec3f(0.75,0.86,1.0)*(sky*0.65+band*0.53+glint*0.8+edge*(0.46+0.32*N.y))*(0.14+tint.a);
 metal+=vec3f(1.0,0.062,0.024)*pow(red,3.0)*(0.1+uniforms.heat*0.46)*(0.14+tint.a);
 fragmentOutputs.color=vec4f(metal,1.0);
}`,
};
export function steel(scene: Scene) {
  const gpu = scene.getEngine().isWebGPU;
  const material = new ShaderMaterial(
    "ronin • blackened steel",
    scene,
    gpu ? wgsl : glsl,
    {
      attributes: ["position", "normal", "color"],
      uniforms: ["world", "worldViewProjection", "eye", "heat"],
      shaderLanguage: gpu ? 1 : 0,
    },
  );
  material.backFaceCulling = false;
  return material;
}
