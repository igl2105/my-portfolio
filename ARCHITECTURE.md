# Architecture

The App Router pre-renders a document containing the bio, stack, projects, experiments and contact links. The interactive client imports the GPU layer only after mounting and checking motion preference. Reading view also works when scripts are disabled.

## Data and interface

- `src/data/content.ts` holds the chapter stops, three projects, profile URLs, tools and experiments. No CMS or server credentials are required.
- `src/components/Experience.tsx` owns loading, keyboard control, chapter navigation, the sound switch and native modal dialogs. It updates React state at content boundaries. The renderer owns continuous state.
- `src/scroll/controller.ts` reads the native scroll position and advances the rendered progress by a fraction `1 − exp(−2.6 × dt)` of the remaining distance on each frame. Frame intervals are capped at 50 ms. One smoothed velocity drives typography, field of view, dust, lighting and sound. The frame loop starts after the visitor chooses their audio mode. Every chapter jump targets the same scroll range. A modal stops camera travel and softens the mix. Closing restores the same viewing position.
- Progress is reversible. Ambient motion, flight articulation and music playback use time, so revisiting a shot restores framing while small details keep moving.

## World

The browser probes WebGPU, initializes its compute capabilities, then tries WebGL 2 on a fresh canvas if startup fails. A single scene holds chapter groups. The renderer limits device pixel ratio and adapts resolution after sampling frame intervals. Window resizing changes both target and distance. Babylon handles graphics context restoration, with timed fallback to HTML if recovery fails.

The camera follows a cubic Hermite path. Each row in `src/engine/camera.ts` holds a route coordinate between 0 and 1.3, eye coordinates, target coordinates, roll and vertical field of view. Positive Z points along the journey. Project stops have shorter tangents. The depth and FOV curves use monotone slopes to prevent overshoot. Pointer input only offsets the camera, never the scroll position.

| Module | Responsibility |
| --- | --- |
| engine/world | Engine lifecycle, fog, background, particles, global lights and frame budget |
| engine/lens | Optional desktop depth of field, FXAA and directional shadows |
| geometry/asteroids | Node Geometry icospheres, displacement, normal smoothing, UVs and instancing |
| geometry/thread and shaders/filament | Spline tubes, GlowLayer, native GLSL and WGSL falloff, light and audio response |
| scenes/systems, scenes/orbit, shaders/accretion and geometry/embers | A solid sphere, lensed halo and three inclined annuli share a fixed point in Chapter 03. The camera follows the thread through the left side of the disk. Time drives the gas and orbiting sparks even while stationary. The invoice steps move a highlight around the rim. |
| shaders/air | All eight chapters share a post-process with two depth slices of moving mist, fine radial strands and peripheral motion blur. Camera travel controls the direction. Smoothed speed controls blur and the mist settles after deceleration. Optical density is capped at 12.5% at the edges. HTML controls remain outside this pass. |
| geometry/kata | The Cyber Ronin choreography on one clock: hips, chest, gaze, feet, elbows and the sword. Each move is one smooth swell of speed from rest to rest, and moves overlap so a joint never stops between them. The blade follows a single path paced by distance, level with the cube's seam while it is inside. Every pose is a pure function of time, so the blade trail and the cloak can look up earlier moments. |
| scenes/ronin, scenes/slash, geometry/ronin and geometry/forge | The rig and the two halves of the SOFTWARE cube. Two-bone joints solve the knees and elbows. Each hand rolls round the hilt to meet its forearm, which keeps the wrists nearly straight. Scroll raises the sword, then a clock carries the strike through independently of scroll speed. |
| geometry/slashArc, geometry/burst, shaders/blaze and shaders/steel | Fire swept from the true path of the blade, and the flash, arcs, sparks and casing chips of the hit. |
| shaders/clouds | A drifting sky with a storm panorama in Chapter 02 and moving layers of procedural cloud density sampled from a seamless 256 × 256 texture |
| scenes/gallery | Two framed displays for RevFlow and Edge Vision, with an articulated operator at the middle project stop |
| scenes/operator, geometry/operator and geometry/console | Profile meshes use the selected operator image as a texture. The neck, elbow, wrist and index finger pivot separately. The scroll position drives the tap and the paper lift. The visual waveform joins the microphone and the invoice in the local coordinate system of the rig. |
| scenes/eagle and scenes/flight | The finale: a timed flight path, the banked turns and wingbeat derived from it, sunrise light and a gentle horizon sway |
| geometry/bird and shaders/pinion | Lofted body, head and bill under instanced feathers, posed from jointed wing bones, with sunlight showing through the vanes |
| geometry/wake and shaders/wisps | The red thread trailing from the eagle's tail and the cloud scraps passing the camera |
| scenes/residence | Sattva mesh buffers, finish transitions, rotation and roof removal |
| scenes/processor | Raised processor die, pins, traces and service-controlled electrical pulses |
| scenes/studio and shaders/earth | Equirectangular night map, atmospheric limb, Gujarat marker and illustrative routes |

The renderer converts normalized scroll position to the route coordinate using routeLength. The web audio layer and the navigation buttons use normalized positions. The two added chapters extend the original scroll distance by 30%.

The three display rigs move past the camera in sequence. The first two detail dialogs use the vector originals. The last uses a simulated camera frame. The generated eagle image is confined to the reading view. The articulated eagle is modeled in code. The final sunrise uses a generated panorama. The flight starts at route coordinate 1.196 and then runs on its own clock, so a jump straight to the last chapter still plays every turn.

The eagle's path is a uniform cubic B-spline through the control points in `src/scenes/flight.ts`, measured from the camera rail. Heading, climb and bank come from the velocity and acceleration of that path, which keeps the body leaning into each turn. Roll leads the turn by a tenth of a second. The wings fold in the dive, beat through the climb and hold a shallow dihedral in the glide. Portrait screens draw the same turns in around the station and bring the eagle up from below. Reversing sends it ahead and out of frame before contact disables it.

## Audio

The first sound gesture creates one AudioContext. The mixer decodes the selected recording and offers a retry on failure. All buffer sources start at a common scheduled time and loop at the shortest duration. The filter chain uses high-pass, low shelf, low-pass and peaking filters, dry and convolved sends, automated gain, stereo pan, compression, analysis and master gain. A separate noise source uses Babylon AudioEngineV2 on that same context for spatial wind. It follows the same volume, mute, modal and tab state.

The score position is independent of scroll. The low-pass cutoff interpolates logarithmically between 350, 1500, 5000, 18000, 12000, 5000, 1500 and 350 Hz. Parameter targets ramp with short time constants. Bass energy subtly affects thread glow, the decision sculpture and the red light under the eagle. The background tab suspends audio and skips the scene update. Unmount stops playback and disposes the scene, engine, listeners, observers, and animation callback.

## Diagnostics

- `/?webgl` forces the compatibility renderer with the lighter optics settings.
- `/?lite` skips the desktop lens pass while preserving backend negotiation.
- The stage element reports its backend through `data-backend`. If hardware support fails, the fallback presents the same content in document order.
- Device and browser testing is listed in DEVELOPMENT_PROGRESS.md.
## First-use latency

The loader submits representative material configurations for the asteroid field, terrain, black hole, screens, residence, processor, globe and eagle before resetting to the opening shot. Each milestone corresponds to a completed scene readiness check. This spends time at entry to reduce compilation interruptions while scrolling. Only the cover textures are needed for this pass. The full SVGs are requested in the detail dialogs, and the recording and wind module load after sound is enabled. If a 3D startup cannot finish in 45 seconds the HTML view remains available.
