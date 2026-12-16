# Vatsal Vachhani · Cinematic portfolio study

16 December 2026 · Preproduction

**Creative direction** — Follow one decision from input to action. A crimson thread travels through a physical world, pauses at a human approval gate, then leads the visitor through the work and into flight. The visitor should be able to stop anywhere and understand the shot.

## What I verified

I inspected the [current portfolio](https://my-portfolio-ochre-omega-16.vercel.app/) and [One Thread](https://ysuriadesign.co/), including its [public browser script](https://ysuriadesign.co/assets/main-DXdSToqt.js) and [styles](https://ysuriadesign.co/assets/main-GjtkQM0j.css). I sampled all six chapters across a 1280 × 720 desktop viewport and a 390 × 844 portrait viewport. I used the chapter rail, scrolled in both directions, opened a project and checked the assets loaded before and after opening it. The walkthrough was muted. Portrait resizing tests layout only. It does not establish touch behavior or performance on a physical phone.

| Moment | Observed behavior | Implication for Vatsal |
| --- | --- | --- |
| Entry | A three-digit loading count gives way to two sound choices on black. | Prepare the first shot before entry. Tie progress to real loading and shader preparation. |
| Opening | A glowing cross sits inside a ring of textured rocks. Light spills across their undersides. The camera advances between them. Dust crosses the foreground. | Give the light a physical source and leave clear space for the name. Preserve detail outside the glow. |
| Transition | The title blurs away while a bright line crosses dark space. A green landscape appears from above, then the camera drops to grass level. | Use changes of scale and viewing angle. Let one shape survive the change in lighting. |
| Third chapter | An orange horizon frames a distant upright structure. Labels appear at close range. | Reveal technical detail only when the camera settles and there is room to read it. |
| Work | The camera approaches a cluster of floating screens. The active caption changes with proximity. Opening a project dims the scene and reveals a gallery with thumbnails and arrows. Additional media appeared in the asset list after opening it. | Preload covers. Fetch supporting material on demand. Preserve camera position and keyboard focus on close. |
| Finale | The view follows a human figure toward a bright opening, through a dark vertical environment and out into space. Contact and restart appear after the final movement. | Use the eagle for the chase, change the camera from behind to alongside, then leave a still reading interval for contact. |

The desktop identity, counter, sound control and chapter navigation sit around the perimeter. Light-weight headlines occupy the lower left. The page loaded Geist. A custom ring tracks the pointer and chapter markers reveal a label. On the narrow viewport the lower controls crowded the project action and the figure was partly cropped. Reserve a separate mobile action row and compose the flight for a vertical frame.

The [existing site](https://my-portfolio-ochre-omega-16.vercel.app/) has a large centered headline, a skills inventory and 12 projects. Keep the detailed material available in HTML and use the three newly supplied projects as the featured selection. The current page links to [igl2105](https://github.com/igl2105), [TCUNIVERSAL](https://github.com/TCUNIVERSAL) and [RevFlow](https://revflow-ai.vercel.app/). Use the updated role, ThreeDot bio and vatsalrvachhani46@gmail.com. Omit the old example email, unsupported metrics and unverified LinkedIn URL.

## Technical evidence and limits

The reference bundle identifies Three.js r186. The browser loaded a GLB figure and image and video project covers. The script includes scroll targets, scene ranges, pointer tracking and smooth chapter jumps. Its quality settings reduce pixel ratio, dust, debris, grass and shadow resolution for small coarse-pointer devices. It also adjusts render resolution with frame time. These observations inform an independent Babylon.js implementation. No reference assets or source code are included.

**Audio** — The public script shows one music element advancing between two files on track end. It routes music through a low-pass filter and peaking EQ, with direct gain, a convolution reverb send and master compression. Filtered noise and synthesized effects are separate from the music. The code interpolates logarithmically between seven cutoff anchors of 480, 850, 1,700, 520, 1,300, 2,400 and 15,000 Hz. Movement speed, transition events, the project dialog and the footer further modify the sound. Opening a project caps the cutoff at 420 Hz and applies a 0.3 gain multiplier. Cutoff and song gain use smoothing time constants of 0.18 and 0.4 seconds respectively.

Those values describe source behavior, not measured sound. I did not verify synchronized stems, song crossfades, high-pass processing on the music, spatial music placement or beat-driven visuals. Generic audio classes in a rendering library alone would not establish use. The most useful finding is the dip in clarity during movement and the return of detail as a shot settles.

## Proposed six-shot sequence

| Scroll | Chapter | Camera and action |
| --- | --- | --- |
| 0–15% | One person | Begin among charcoal asteroids. A narrow line of light catches one silver feather. Vatsal's tagline sits in the dark lower left. |
| 15–30% | Software as we know it is dead | Descend past a suspended relief of rigid dashboard panels. One line leaves its grid and carries a request into depth. |
| 30–50% | A new frame of mind | Follow an invoice draft from a read-only lookup to a human approval gate. The pulse stops at the gate. The camera moves around it to reveal the exhibition. |
| 50–70% | The work | Slow down at RevFlow, Autonomous Finance & Voice Agents and Local Edge Vision Monitor. Each display gets a stable viewing angle and its own optional detail view. |
| 70–90% | Shipped | Show a small selection of existing experiments, such as the Python mentor and card scanner. Pull back from the silver feather to reveal an articulated eagle. Let one wingbeat carry the camera into a glide. |
| 90–100% | What’s next | Follow the eagle briefly, then let it bank away. The thread settles beneath the contact line and fades. Keep email, social links and restart available. |

Create original eagle concept imagery and build a separate 3D asset with modeled primary feathers, articulated wings and controlled banking. Test the silhouette from the actual chase camera early. Use original explanatory diagrams where real project captures are unavailable and label them as illustrations. No synthetic client data or invented product results.

## First implementation test

1. Build the first two connected environments in a persistent Babylon.js canvas with WebGPU and WebGL 2 fallback. Use one Lenis and ScrollTrigger progress value for the camera spline, thread, lighting, typography and audio targets. Keep music playback on its own clock.
2. Compare wide shots, transition midpoints and settled views while scrolling slowly, jumping chapters and reversing direction. Check that focus changes leave reading time and that reversing restores the composition without restarting audio.
3. Test muted entry and original temporary audio. Start with the supplied presets, then tune movement, gallery and outro changes by ear. Add the user's track later, subject to rights for publication.
4. Compare desktop and portrait recordings, frame times and transfer sizes before expanding the world. Target 60 fps desktop, 30–60 fps mobile, under 3 MB critical assets and under 10 MB compressed 3D assets. These are unmeasured goals. Test reduced motion, keyboard use, context loss and the HTML fallback.

The analysis is complete for creative direction. The build, visual comparison against rendered scenes, physical-device tests and listening pass remain ahead.
