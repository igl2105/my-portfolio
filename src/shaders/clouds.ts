import { ShaderMaterial } from "@babylonjs/core/Materials/shaderMaterial";
import { RawTexture } from "@babylonjs/core/Materials/Textures/rawTexture";
import { Constants } from "@babylonjs/core/Engines/constants";
import { Vector4 } from "@babylonjs/core/Maths/math.vector";
import { Texture, mix, random, type Scene } from "../engine/tools";

// Generate a seamless density field once. The high cloud bank drifts behind
// faster, independently moving wisps without exposing the panorama edges.
function density(scene: Scene) {
  const dim = 256;
  const rand = random(9041);
  const grid = new Float32Array(dim * dim);
  let sum = 0;
  for (let n = 4, weight = 1; n <= 128; n *= 2, weight *= 0.58) {
    const cells = Float32Array.from({ length: n * n }, rand);
    const sample = (x: number, y: number) => cells[(x % n) + n * (y % n)];
    sum += weight;
    for (let y = 0; y < dim; y++) {
      const j = (y * n) / dim,
        b = Math.floor(j),
        v = j - b;
      for (let x = 0; x < dim; x++) {
        const i = (x * n) / dim,
          a = Math.floor(i),
          u = i - a;
        const f = u * u * (3 - 2 * u);
        grid[y * dim + x] +=
          weight *
          mix(
            mix(sample(a, b), sample(a + 1, b), f),
            mix(sample(a, b + 1), sample(a + 1, b + 1), f),
            v * v * (3 - 2 * v),
          );
      }
    }
  }
  const pixels = Uint8Array.from(grid, (v) =>
    Math.min(255, Math.max(0, 128 + 410 * (v / sum - 0.5))),
  );
  const tex = RawTexture.CreateRTexture(
    pixels,
    dim,
    dim,
    scene,
    false,
    false,
    Texture.BILINEAR_SAMPLINGMODE,
    Constants.TEXTURETYPE_UNSIGNED_BYTE,
  );
  tex.wrapU = tex.wrapV = Texture.WRAP_ADDRESSMODE;
  return tex;
}
const glsl = {
  vertexSource: `precision highp float;
attribute vec3 position;attribute vec2 uv;
uniform mat4 worldViewProjection; varying vec2 skyUV;
void main(){skyUV=uv;gl_Position=worldViewProjection*vec4(position,1.);}`,
  fragmentSource: `precision highp float;
uniform sampler2D stars;uniform sampler2D field;uniform vec4 air;uniform float clockTime;
uniform sampler2D storm;uniform float rain;uniform float framing;
varying vec2 skyUV;
void main(){
  vec2 coord=skyUV*vec2(1.75,1.08);
  float t=clockTime;
  float w=texture2D(field,coord*.7-vec2(t*.004,t*.001)).r;
  float a=texture2D(field,coord*1.5+vec2(w*.41-t*.016,t*.003)).r;
  float b=texture2D(field,coord*3.8+vec2(-t*.051,a*.32+t*.013)).r;
  float mist=.55*w+.29*a+.16*b;
  float cover=smoothstep(.31,.69,mist);
  float rim=smoothstep(.39,.61,mist)*(1.-smoothstep(.6,.74,mist));
  vec2 drift=vec2(.069*sin(.085*t),.026*sin(.123*t));
  vec3 space=texture2D(stars,.5+(skyUV-.5)*vec2(.85,.94)+drift).rgb;
  vec3 light=space*air.w+air.xyz;
  vec3 smoke=vec3(.154,.14,.147)*rim*(.28+.72*b)*(.45+.55*air.w);
  vec2 uv=vec2(.5+(skyUV.x-.5)/framing,1.-(1.-skyUV.y)/framing);
  uv+=drift*.32*smoothstep(.48,.85,uv.y);
  vec3 mountain=texture2D(storm,clamp(uv,.002,.998)).rgb*(.85+.24*mist-.36*cover*smoothstep(.42,.9,uv.y));
  mountain=mix(vec3(.025,.03,.041)+smoke,mountain,smoothstep(.0,.115,uv.y));
  mountain*=mix(vec3(1.),vec3(.31,.24,.23),smoothstep(.012,.064,air.x));
  gl_FragColor=vec4(mix(light*(1.24-.56*cover)+smoke,mountain,rain),1.);
}`,
};
const wgsl = {
  vertexSource: `attribute position:vec3f;attribute uv:vec2f;
uniform worldViewProjection:mat4x4f;varying skyUV:vec2f;
@vertex fn main(input:VertexInputs)->FragmentInputs{
 vertexOutputs.skyUV=input.uv;
 vertexOutputs.position=uniforms.worldViewProjection*vec4f(input.position,1.0);
}`,
  fragmentSource: `var starsSampler:sampler;var stars:texture_2d<f32>;
var fieldSampler:sampler;var field:texture_2d<f32>;
var stormSampler:sampler;var storm:texture_2d<f32>;uniform rain:f32;uniform framing:f32;
uniform air:vec4f;uniform clockTime:f32;varying skyUV:vec2f;
@fragment fn main(input:FragmentInputs)->FragmentOutputs{
  let coord=input.skyUV*vec2f(1.75,1.08);
  let t=uniforms.clockTime;
  let w=textureSample(field,fieldSampler,coord*0.7-vec2f(t*0.004,t*0.001)).r;
  let a=textureSample(field,fieldSampler,coord*1.5+vec2f(w*0.41-t*0.016,t*0.003)).r;
  let b=textureSample(field,fieldSampler,coord*3.8+vec2f(-t*0.051,a*0.32+t*0.013)).r;
  let mist=0.55*w+0.29*a+0.16*b;
  let cover=smoothstep(0.31,0.69,mist);
  let rim=smoothstep(0.39,0.61,mist)*(1.0-smoothstep(0.60,0.74,mist));
  let drift=vec2f(0.069*sin(0.085*t),0.026*sin(0.123*t));
  let space=textureSample(stars,starsSampler,vec2f(0.5)+(input.skyUV-vec2f(0.5))*vec2f(0.85,0.94)+drift).rgb;
  let light=space*uniforms.air.w+uniforms.air.xyz;
  let smoke=vec3f(0.154,0.14,0.147)*rim*(0.28+0.72*b)*(0.45+0.55*uniforms.air.w);
  var uv=vec2f(0.5+(input.skyUV.x-0.5)/uniforms.framing,1.0-(1.0-input.skyUV.y)/uniforms.framing);
  uv+=drift*0.32*smoothstep(0.48,0.85,uv.y);
  var mountain=textureSample(storm,stormSampler,clamp(uv,vec2f(0.002),vec2f(0.998))).rgb*(0.85+0.24*mist-0.36*cover*smoothstep(0.42,0.9,uv.y));
  mountain=mix(vec3f(0.025,0.03,0.041)+smoke,mountain,smoothstep(0.0,0.115,uv.y));
  mountain*=mix(vec3f(1.0),vec3f(0.31,0.24,0.23),smoothstep(0.012,0.064,uniforms.air.x));
  fragmentOutputs.color=vec4f(mix(light*(1.24-0.56*cover)+smoke,mountain,uniforms.rain),1.0);
}`,
};
export function clouds(scene: Scene) {
  const gpu = scene.getEngine().isWebGPU;
  const material = new ShaderMaterial(
    "drifting cloud layers",
    scene,
    gpu ? wgsl : glsl,
    {
      attributes: ["position", "uv"],
      uniforms: ["worldViewProjection", "air", "clockTime", "rain", "framing"],
      samplers: ["stars", "field", "storm"],
      shaderLanguage: gpu ? 1 : 0,
    },
  );
  material.setTexture("stars", new Texture("/images/sky.webp", scene));
  const field = density(scene);
  material.setTexture("field", field);
  material.setTexture("storm", new Texture("/images/storm.webp", scene));
  const air = new Vector4();
  return {
    material,
    field,
    update(
      t: number,
      dim: number,
      forest: number,
      dawn: number,
      framing: number,
    ) {
      material.setFloat("framing", framing);
      material.setFloat("clockTime", t);
      material.setFloat("rain", forest);
      material.setVector4(
        "air",
        air.set(
          0.009 * forest + 0.059 * dawn,
          0.04 * forest + 0.008 * dawn,
          0.04 * forest + 0.002 * dawn,
          dim * 1.14,
        ),
      );
    },
  };
}
