import { ShaderStore } from "@babylonjs/core/Engines/shaderStore";
import { PostProcess } from "@babylonjs/core/PostProcesses/postProcess";
import { Vector4 } from "@babylonjs/core/Maths/math.vector";
import { smooth, Texture, type Scene, type Animate } from "../engine/tools";

// Advect a sparse set of depth slices through the view. The position of
// each slice comes from camera travel, so reversing naturally retraces it.
// Drift continues on elapsed time. Smooth end weights hide slice recycling.
function source(gpu: boolean, low: boolean) {
  const f = gpu ? "let" : "float",
    v = gpu ? "vec2f" : "vec2",
    c = gpu ? "vec3f" : "vec3",
    V = gpu ? "let" : v,
    C = gpu ? "let" : c;
  const read = (name: string, q: string) =>
    gpu
      ? `textureSampleLevel(${name},${name}Sampler,${q},0.0)`
      : `texture2D(${name},${q})`;
  const sample = (q: string) => read("textureSampler", q) + ".rgb";
  const count = low ? 3 : 5;
  const taps = Array.from({ length: count }, (_, i) =>
    sample(`uv + delta * ${(i / (count - 1) - 0.5).toFixed(3)}`),
  ).join("+");
  return `${
    gpu
      ? `
    varying vUV:vec2f;var textureSamplerSampler:sampler;var textureSampler:texture_2d<f32>;
    var fieldSampler:sampler;var field:texture_2d<f32>;uniform wind:vec4f;uniform viewData:vec4f;
    fn mist(dir:vec2f,offset:f32,w:vec4f,h:vec4f)->f32`
      : `
    precision highp float; varying vec2 vUV;
    uniform sampler2D textureSampler; uniform sampler2D field;
    uniform vec4 wind;uniform vec4 viewData;
    float mist(vec2 dir,float offset,vec4 w,vec4 h)`
  } {
      ${f} phase = w.x*0.085 + offset;
      ${f} depth = 1.0-fract(phase);
      ${f} weight = sin(3.14159265*depth);
      ${V} slide = ${v}(h.x*0.047-w.y*0.022, h.y*0.062+w.y*0.006);
      ${V} q = dir * ${v}(0.52,1.06)*(0.15+depth) + slide + ${v}(floor(phase)*0.393 + offset);
      ${f} curl = ${read("field", "q*0.76")}.r;
      ${f} cloud = ${read("field", "q*1.35+" + v + "(curl*0.38,curl*0.21)")}.r;
      ${f} strand = ${read("field", "q*3.84+" + v + "(cloud*0.19,w.y*0.013)")}.r;
      return weight*weight*smoothstep(0.46,0.86,0.27*curl+0.54*cloud+0.19*strand);
    }
    ${
      gpu
        ? `@fragment fn main(input:FragmentInputs)->FragmentOutputs{
      let uv=input.vUV;
      let w=uniforms.wind;
      let h=uniforms.viewData;`
        : `void main(){vec2 uv=vUV;vec4 w=wind;vec4 h=viewData;`
    }
      ${V} radial = uv-${v}(0.5);
      ${f} edge = smoothstep(0.14,0.61,length(radial));
      ${V} delta = radial * (w.z*0.039*edge);
      ${C} sceneColor = (${taps})/${count}.0;
      ${V} dir = radial*${v}(h.z,1.0);
      ${V} flow = dir + ${v}(-dir.y,dir.x)*(h.w*0.42*edge);
      ${f} cloud = mist(flow,0.0,w,h)+mist(flow,0.5,w,h);
      // Streamers move radially with distance, thinning into short silver
      // strands as they pass the lens. The two axes wrap at a full turn.
      ${f} angle = ${gpu ? "atan2" : "atan"}(flow.y,flow.x+0.00001)*0.15915494;
      ${f} along = log(max(0.01,length(flow)))*0.6 - w.x*0.093;
      ${V} polar = ${v}(angle*4.0+w.y*0.014,along);
      ${f} breeze = ${read("field", "polar")}.r;
      ${f} silk = ${read("field", "polar*" + v + "(4.0,1.4)+" + v + "(0.055*breeze,0.0)")}.r;
      ${f} wisp = smoothstep(0.56,0.97,0.57*breeze+0.43*silk);
      // Cap optical density even on a fling. Only the periphery softens.
      ${f} veil = min(0.125, cloud*(0.014+0.074*w.w)*(0.10+0.90*edge)
                   + wisp*edge*w.w*0.086);
      ${f} light = clamp((sceneColor.r-sceneColor.b)*1.45+h.w*0.58,0.0,1.0);
      ${C} scatter = mix(${c}(0.57,0.61,0.67),${c}(1.0,0.36,0.19),light);
      ${f} rail = smoothstep(0.8,0.98,uv.x);
      ${f} copy = (1.0-smoothstep(0.2,0.48,uv.x))*smoothstep(1.0,1.4,h.z);
      ${C} result = mix(sceneColor,scatter,veil)*(1.0-h.w*(rail*0.62+copy*0.49));
      ${gpu ? "fragmentOutputs.color=vec4f(result,1.0);" : "gl_FragColor=vec4(result,1.0);"}
    }`;
}

export function air(scene: Scene, field: Texture, low: boolean): Animate {
  const camera = scene.activeCamera!;
  const engine = scene.getEngine();
  const gpu = engine.isWebGPU;
  const name = low ? "thinAirMobile" : "thinAir";
  const store = gpu ? ShaderStore.ShadersStoreWGSL : ShaderStore.ShadersStore;
  store[name + "PixelShader"] = source(gpu, low);
  const pass = new PostProcess("Thin air", name, {
    camera,
    size: 1,
    uniforms: ["wind", "viewData"],
    samplers: ["field"],
    shaderLanguage: gpu ? 1 : 0,
    samplingMode: Texture.BILINEAR_SAMPLINGMODE,
  });
  const wind = new Vector4(),
    view = new Vector4();
  pass.onApply = (effect) => {
    effect.setVector4("wind", wind);
    effect.setVector4("viewData", view);
    effect.setTexture("field", field);
  };
  let wake = 0;
  return ({ t, p, speed, dt }) => {
    const { x, y, z } = camera.position;
    const travel = Math.sqrt(smooth(0.001, 0.066, speed));
    wake += (travel - wake) * (1 - Math.exp(-dt * (travel > wake ? 14 : 5)));
    const blur = 0.42 * travel + 0.58 * smooth(0.055, 0.27, speed);
    const heat = smooth(0.194, 0.254, p) * (1 - smooth(0.47, 0.512, p));
    wind.set(z, t, blur, wake);
    view.set(x, y, engine.getAspectRatio(camera), heat);
  };
}
