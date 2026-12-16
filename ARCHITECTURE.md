# Architecture

The App Router pre-renders a document containing the bio, stack, projects, experiments and contact links. The interactive client imports the GPU layer only after mounting and checking motion preference. Reading view also works when scripts are disabled.

## Data and interface

- `src/data/content.ts` holds the chapter stops, three projects, profile URLs, tools and experiments. No CMS or server credentials are required.
- `src/components/Experience.tsx` owns loading, keyboard control, chapter navigation, the sound switch and native modal dialogs. It updates React state at content boundaries. The renderer owns continuous state.
- `src/scroll/controller.ts` drives Lenis from the GSAP ticker and reads one ScrollTrigger from zero to maximum document scroll. Every chapter jump targets the same scroll range. A modal stops camera travel and softens the mix. Closing restores the same viewing position.
- Progress is reversible. Ambient motion, flight articulation and music playback use time, so revisiting a shot restores framing while small details keep moving.

## World

The browser probes WebGPU, initializes its compute capabilities, then tries WebGL 2 on a fresh canvas if startup fails. A single scene holds chapter groups. The renderer limits device pixel ratio and adapts resolution after sampling frame intervals. Window resizing changes both target and distance. Babylon handles graphics context restoration, with timed fallback to HTML if recovery fails.

The camera follows a cubic Hermite path. Each row in `src/engine/camera.ts` holds a route coordinate between 0 and 1.3, eye coordinates, target coordinates, roll and vertical field of view. Positive Z points along the journey. The project stops have shorter tangents to slow the camera. Pointer input only offsets the camera, never the scroll position.

| Module | Responsibility |
| --- | --- |
| engine/world | Engine lifecycle, fog, background, particles, global lights and frame budget |
| engine/lens | Optional desktop depth of field, FXAA and directional shadows |
| geometry/asteroids | Node Geometry icospheres, displacement, normal smoothing, UVs and instancing |
| geometry/thread and shaders/filament | Spline tubes, GlowLayer, native GLSL and WGSL falloff, light and audio response |
| scenes/systems | Procedural hills, instanced grass, rings, node material and wire graph |
| scenes/optic | Rotational surfaces for the mechanical eagle eye, curved lens, moving dials and milled metal barrel |
| scenes/gallery | Three PBR-framed displays with generated texture previews |
| scenes/eagle | Lofted body, head and bill, layered feather meshes with shoulder, wrist and neck articulation |
| scenes/residence | Sattva mesh buffers, finish transitions, rotation and roof removal |
| scenes/processor | Raised processor die, pins, traces and service-controlled electrical pulses |
| scenes/studio and shaders/earth | Equirectangular night map, atmospheric limb, Gujarat marker and illustrative routes |

The renderer converts normalized scroll position to the route coordinate using routeLength. The web audio layer and the navigation buttons use normalized positions. The two added chapters extend the original scroll distance by 30%.

The three display rigs move past the camera in sequence. The first two detail dialogs use the vector originals. The last uses a simulated camera frame. The generated eagle image is confined to the reading view. The articulated eagle is modeled in code. The final sunrise uses a generated panorama. The flight starts at route coordinate 1.184. Reversing into contact disables the eagle and its lights.

## Audio

The first sound gesture creates one AudioContext. A worker synthesizes the original loop, or the mixer decodes the supplied tracks. All buffer sources start at a common scheduled time and loop at the shortest duration. The filter chain uses high-pass, low shelf, low-pass and peaking filters, dry and convolved sends, automated gain, stereo pan, compression, analysis and master gain. A separate noise source uses Babylon AudioEngineV2 on that same context for spatial wind. It follows the same volume, mute, modal and tab state.

The score position is independent of scroll. Filter frequencies interpolate logarithmically. Parameter targets ramp with short time constants. Bass energy subtly affects thread glow, the decision sculpture and wing stroke. The background tab suspends audio and skips the scene update. Unmount stops playback and disposes the scene, engine, listeners, observers, animation callback and worker.

## Diagnostics

- `/?webgl` forces the compatibility renderer with the lighter optics settings.
- `/?lite` skips the desktop lens pass while preserving backend negotiation.
- The stage element reports its backend through `data-backend`. If hardware support fails, the fallback presents the same content in document order.
- Device and browser testing is listed in DEVELOPMENT_PROGRESS.md.
## First-use latency

The loader submits representative material configurations for the asteroid field, terrain, decision graph, screens, residence, processor, globe and eagle before resetting to the opening shot. Each milestone corresponds to a completed scene readiness check. This spends time at entry to reduce compilation interruptions while scrolling. Only the cover textures are needed for this pass. The full SVGs are requested in the detail dialogs, and the music worker and wind module load after sound is enabled. If a 3D startup cannot finish in 45 seconds the HTML view remains available.
