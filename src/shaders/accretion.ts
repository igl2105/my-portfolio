import { ShaderMaterial } from "@babylonjs/core/Materials/shaderMaterial";
import { Vector4 } from "@babylonjs/core/Maths/math.vector";
import { Texture, type Vector3, type Scene } from "../engine/tools";
import { annulus, tiltX, tiltZ } from "../scenes/orbit";

// Share orbital coordinates and thermal response between native WebGPU and
// WebGL shaders. Only declarations, constructors and texture calls differ.
function source(gpu: boolean, halo: boolean) {
  const F = gpu ? "let" : "float",
    V = gpu ? "let" : "vec2",
    C = gpu ? "let" : "vec3";
  const v = gpu ? "vec2f" : "vec2",
    c = gpu ? "vec3f" : "vec3";
  const angle = gpu ? "atan2" : "atan";
  const sample = gpu
    ? "textureSampleLevel(field, fieldSampler, q, 0.0)"
    : "texture2D(field,q)";
  const field = gpu ? "fn density(q:vec2f)->f32" : "float density(vec2 q)";
  const flow = gpu
    ? "fn gas(a:f32,r:f32,t:f32)->f32"
    : "float gas(float a,float r,float t)";
  const stream = `
  ${field} {return ${sample}.r;}
  // Azimuth in turns wraps at the seam. Phases run continuously, independent
  // of scroll. Separate orbital speeds keep the gas from rotating as a decal.
  ${flow} {
    ${F} eddy = density(${v}(a*2.0-t*0.14+r*0.24,r*0.69-t*0.013))-0.5;
    ${F} shell = r + 0.048*eddy;
    ${F} curl = density(${v}(a*5.0-t*0.51+shell*0.4,shell*1.9+0.033*eddy));
    ${F} streak = density(${v}(a*4.0-t*0.67+0.08*curl,shell*5.2+0.08*curl));
    ${F} wake = density(${v}(a*9.0-t*1.13+shell*0.72,shell*9.3+0.22*curl));
    ${F} knots = smoothstep(0.22,0.86,0.55*curl+0.45*streak+0.35*eddy);
    return 0.25*curl+0.28*streak+0.17*wake+0.35*knots+0.12*eddy;
  }`;

  // Impact parameter of a view ray with respect to the black sphere.
  // Reproject the selected artwork onto lensed arcs. The disk itself is
  // intersected separately, so both its faces can sweep across the lens.
  const arch = `
    if(dot(point,ray)<0.0){discard;}
    ${C} side = normalize(cross(${c}(0.0,1.0,0.0),-eye));
    ${C} up = normalize(cross(-eye,side));
    ${C} offset = eye - dot(eye,ray)*ray;
    ${F} r = length(offset);
    ${V} xy = normalize(${v}(dot(offset,side),dot(offset,up))+${v}(0.000001))*r;
    ${F} az = ${angle}(xy.y,xy.x+0.00001);
    ${F} upper = smoothstep(-0.36,0.68,xy.y-0.2*xy.x);
    ${F} bend = r / (1.0+0.18*upper);
    ${F} rim = gas(az*0.15915494,bend,t);
    ${V} uv = ${v}(0.627,0.59)+xy*${v}(0.1517,0.2275)*(1.0+0.036*(rim-0.5));
    ${C} base = ${gpu ? "textureSampleLevel(plate,plateSampler,uv,0.0)" : "texture2D(plate,uv)"}.rgb;
    ${F} contour = abs(r-1.005);
    ${F} arc = smoothstep(0.86,1.0,cos(az-0.88*t+0.52*bend));
    ${F} marker = smoothstep(0.955,1.0,cos(az-1.98*state.z))*min(1.0,state.z);
    ${F} flare = exp(-abs(bend-1.21)*7.0);
    ${F} tongues = smoothstep(0.41,0.92,rim);
    ${F} heat = flare*(tongues*(0.66+0.7*arc)+marker*1.28);
    ${C} edge = ${c}(1.0,0.67,0.41)*(1.28*exp(-contour*195.0)+0.25*exp(-contour*21.0));
    ${C} result = base*${c}(1.0,0.89,0.78)*(0.44+0.77*tongues)+${c}(1.0,0.25,0.04)*heat+edge;
    ${F} alpha = state.y*(1.0-smoothstep(1.46,1.94,r));
  `;
  const disk = `
    ${F} r = length(point.xz);
    ${F} a = ${angle}(point.z,point.x+0.00001)*0.15915494;
    ${F} layer = point.y - ${tiltX}*point.x - ${tiltZ}*point.z;
    ${F} twist = a+0.085*r + 0.036*layer;
    ${F} fuel = gas(twist,r*0.74+layer*0.21,t*1.12);
    ${F} wave = density(${v}(twist*3.0-0.28*t,r*0.61+fuel*0.064));
    ${F} hot = smoothstep(0.27,0.9,fuel*0.8+wave*0.35);
    ${F} strand = smoothstep(0.64,0.99,0.63*fuel+0.52*wave);
    ${F} envelope = smoothstep(${annulus.inner},1.18,r)*(1.0-smoothstep(1.34,3.95,r));
    ${F} body = exp(-abs(layer)*15.0);
    ${F} clearance = smoothstep(0.05,0.65,length(point-eye));
    ${F} doppler = 0.86+0.19*dot(ray.xz,${v}(-point.z,point.x))/r;
    ${F} strength = (0.24+hot*0.84+strand*0.57)*doppler;
    ${F} flame = (body*0.72+0.74*hot+0.56*strand)*envelope;
    ${C} result = (${c}(1.0,0.102,0.012)*strength+${c}(0.18,0.47,0.17)*strand*strength)* (0.8+0.18*state.w);
    ${F} alpha = state.y*clearance*flame*(0.1+0.5*body);
  `;
  const main = `
    ${C} ray=normalize(point-eye);
    ${F} t=state.x;
    ${halo ? arch : disk}
  `;
  if (gpu)
    return {
      vertexSource: `attribute position:vec3f;uniform worldViewProjection:mat4x4f;varying local:vec3f;
    @vertex fn main(input:VertexInputs)->FragmentInputs{
      vertexOutputs.local=input.position;
      vertexOutputs.position=uniforms.worldViewProjection*vec4f(input.position,1.0);
    }`,
      fragmentSource: `${halo ? "var plateSampler:sampler;var plate:texture_2d<f32>;" : ""}
    var fieldSampler:sampler;var field:texture_2d<f32>;
    uniform params:vec4f;uniform observer:vec3f;varying local:vec3f;
    ${stream}
    @fragment fn main(input:FragmentInputs)->FragmentOutputs{
      let point=input.local;
      let eye=uniforms.observer;
      let state=uniforms.params;
      ${main}
      fragmentOutputs.color=vec4f(result,alpha);
    }`,
    };
  return {
    vertexSource: `precision highp float;
    attribute vec3 position;uniform mat4 worldViewProjection;varying vec3 point;
    void main(){point=position;gl_Position=worldViewProjection*vec4(position,1.0);}`,
    fragmentSource: `precision highp float;
    uniform sampler2D plate;uniform sampler2D field;uniform vec4 params;
    uniform vec3 observer;varying vec3 point;
    ${stream}
    void main(){
      vec3 eye=observer;
      vec4 state=params;
      ${main}
      gl_FragColor=vec4(result,alpha);
    }`,
  };
}

export function accretion(scene: Scene, field: Texture, halo: boolean) {
  const gpu = scene.getEngine().isWebGPU;
  const material = new ShaderMaterial(
    halo ? "Lensed light" : "Accretion flow",
    scene,
    source(gpu, halo),
    {
      attributes: ["position"],
      uniforms: ["worldViewProjection", "params", "observer"],
      samplers: halo ? ["plate", "field"] : ["field"],
      shaderLanguage: gpu ? 1 : 0,
      needAlphaBlending: true,
    },
  );
  if (halo) {
    const plate = new Texture("/images/singularity.webp", scene);
    plate.wrapU = plate.wrapV = Texture.CLAMP_ADDRESSMODE;
    material.setTexture("plate", plate);
  }
  material.setTexture("field", field);
  material.backFaceCulling = false;
  material.disableDepthWrite = true;
  material.alphaMode = 1;
  const params = new Vector4();
  return {
    material,
    update(
      eye: Vector3,
      t: number,
      opacity: number,
      focus: number,
      beat: number,
    ) {
      material.setVector3("observer", eye);
      material.setVector4("params", params.set(t, opacity, focus, beat));
    },
  };
}
