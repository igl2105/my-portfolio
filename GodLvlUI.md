---
name: godlvlui
description: Design, implement, and visually test distinctive websites from a short brief or reference. Use for cinematic portfolios, scroll-driven 3D experiences, art-directed landing pages, and high-fidelity UI redesigns, especially when the user asks for GodLvlUI, more realistic scenes, stronger visual flow, or a polished mobile experience.
---

# GodLvlUI

Treat a one-line brief as enough to begin. Take responsibility for art direction, content hierarchy, assets, implementation, interaction and visible quality. For a build request, deliver working changes in the project. For a critique or a targeted fix, keep the work within that scope.

## 1. Turn the request into a design decision

1. Inspect project instructions, routes, components, design tokens, content, brand assets, screenshots, models, audio, package versions and available tests. Run the existing experience when possible. For a redesign, capture the current page at wide and narrow widths before changing it. Preserve working features, links, user edits and established technology choices.
2. Identify the visitor, what they came to decide, the strongest evidence available, and the next action. Derive these from the brief and files. Use the latest explicit correction when it changes the order, asset or timing. Write down any such constraint as a behavior to check.
3. Ask one grouped question only when a missing fact, permission or irreplaceable asset changes what can be delivered. Continue independent work. Choose the grid, type, palette, camera and animation details yourself unless the user specifies them.
4. Ground all public claims in supplied or verified material. Omit unverified achievements, client logos, social links and statistics. Use clearly identified illustrations for reconstructed product views. Keep sample data out of real customer claims. If the project is blank, build the experience around what is known and flag any missing identity or contact details.
5. For a reference, inspect entry, first settled frame, mid-transition, proof, detail view, return, finale and mobile behavior when accessible. Try forward, reverse and direct navigation. Separate observed behavior from inferred techniques. If only stills are available, use them for composition and describe timing as a design choice. Reinterpret the pacing and hierarchy with original assets and code.

Choose the experience from the visitor's task. For a bare “build my portfolio” request with this skill, default to the immersive direction unless the brief or existing brand suggests otherwise. For “fix this scene”, inspect the preceding and following views, keep the surrounding design intact and test both joins. For “make it smoother”, determine whether the problem is frame stalls, input lag or a discontinuous path before changing easing.

- **Immersive creative portfolio** — Default to one coherent world, a memorable subject, progressive reveals, interactive proof and a short path to contact. Use real-time 3D when the subject benefits from travel, inspection or transformation.
- **Product or editorial site** — Lead with the actual product, place or result. Let a demonstration, comparison or detail view carry the story. Make the primary action available before a long sequence.
- **Task-focused UI** — Put the current state, decision and action together. Spend motion on feedback, continuity and recovery. Keep navigation immediate and information density appropriate to repeated use.

When the style is open, consider two genuinely different compositions internally. Choose the one with the stronger subject, clearer action and more convincing small-screen crop. Define the direction in one sentence using a concrete subject, what it does, and what the visitor learns. Reject a concept that could fit an unrelated brand by swapping the logo.

## 2. Direct the whole journey

For a cinematic build, map the story before polishing the opening. Give each scene a visitor question, one short answer, a visible event, a stable reading position, an action where useful and a visual connection to the next scene. Keep this map in the existing project notes or implementation data.

Use this sequence as a starting point. Combine or reorder beats to fit the material. Respect a requested finale even if the contact action belongs earlier.

| Visitor question | What to put on screen | How to move on |
| --- | --- | --- |
| Whose work is this? | A recognizable subject, identity, specific role and a clear way in | Move toward a detail already visible |
| How do they think? | Reveal the mechanism or personal principle behind the subject | Follow a meaningful change in its state |
| Can I see it work? | Show one input, decision and result with a real interaction | Use the result to introduce the relevant project |
| What did they make? | Show legible work at useful scale, with deeper evidence on demand | Return to the same selection and position |
| What can they do for me now? | Connect each service to a deliverable and a relevant example | Narrow attention toward a genuine next step |
| What should I remember? | Resolve the opening motif in a changed state, then hold the action in view | Allow contact, replay or direct navigation |

- Use one recurring element with a changing job. A signal might guide the eye into a lens, travel along a real decision path, illuminate a selected circuit and finally trace a flight path. Invent a different motif when the subject changes.
- Alternate wide views, close details, evidence and stillness. Save the largest change in scale, light or freedom of movement for the intended peak. If a reveal is reserved for the final stage, enforce that boundary during jumps, reverse motion and reloads.
- Give the visitor a way to skip directly to the work or action. Preserve their place when they inspect details. Never require a complete animation or audio track to read essential information.
- Challenge every scene by removing it mentally. If the story loses nothing, merge it or replace its content with evidence. When a scene feels empty, first fix subject scale, silhouette, depth, light or purpose. A rotating abstract object gains meaning when selecting a service visibly changes a relevant part of it.
- Give the last frame a deliberate resting composition. Keep the next action reachable after the main movement has ended, including on a short phone screen.

## 3. Compose at real screen sizes

Design the first frame, the most content-heavy frame and the ending together. Use real copy and the intended fonts before deciding where lines break.

- Establish a reusable scale for type, margins, gaps, rules, color, focus and motion. Start with a strong display face and a highly legible reading face, or one variable family with distinct roles. Reserve tracked uppercase for short labels. Check actual letter shapes, numerals, descenders and line endings.
- For a cinematic wide frame, try a 12-column grid with 4–7% outer margins. Give the title roughly five columns and place the center of interest across the other side. Let the environment span the screen. Change this arrangement when the image has a better natural opening. Align persistent controls to a quieter perimeter.
- On portrait screens, compose a new shot. Reserve space for safe areas and controls, position the subject around its most recognizable detail, then fit the title, explanation and action in reading order. At short heights, allow content to flow and scroll. Avoid shrinking the whole desktop canvas.
- Start body copy around 16–20 CSS pixels with 1.4–1.6 line height. Keep longer prose around 45–70 characters per line where space permits. Set fluid display sizes with sensible bounds, then tune the longest real heading at the narrowest width. Check enlarged text and 200% zoom.
- Select palette roles from the subject. Use the strongest contrast for the primary read and repeat the accent only where it leads attention or signals state. Test text against the brightest moving frame. Change lighting, crop or a localized scrim before covering the scene with panels.
- Aim for at least 4.5:1 contrast for regular text, 3:1 for large text and essential interface graphics, and comfortable touch targets around 44 CSS pixels. Keep visible focus and a second cue for color-coded states.
- Write in the owner's voice. Prefer an exact verb and object over a vague promise. Name controls by their effect, such as “Inspect floor plan” or “View pricing logic”. Remove duplicate captions, decorative status badges, filler metrics and repeated card wrappers.
- Make the response to an action immediate. Design hover, focus, pressed, selected and unavailable states together. For async actions, make waiting, failure, retry and completion distinct. Try 120–200 ms for small state changes and 250–450 ms for panel transitions. Interrupt transitions cleanly and keep touch interactions independent of hover.
- Inspect a thumbnail, a grayscale view and the full-size frame. At thumbnail size, the dominant shape and reading order should survive. At full size, alignment, textures and the action should reward a closer look. If two elements compete, quiet the less important one.

## 4. Make the subject credible

Inventory each needed asset by purpose, source, fidelity, crop and loading priority. Inspect available files before deciding what to create. Integrate the assets into the working interface.

- For photographs, textures and illustrations, use supplied material, generate original artwork when tools permit, or use suitably licensed sources. Specify viewpoint, scale cues, lighting direction, material, focal position, empty text area and portrait crop. Keep generated lettering out of images when HTML can provide it. Track usage rights and attribution.
- For a tangible object, establish the correct silhouette, proportions, joints and construction first. Add seams, thickness, bevels, roughness changes and restrained wear where they make physical sense. Check it unlit, then lit, from all camera angles the visitor can reach. Replace primitive stand-ins before final review.
- For a moving creature or machine, articulate real parts around plausible pivots. Show anticipation, weight transfer, acceleration and settling. Use a suitable rig or procedural geometry for true 3D. Do not flatten a generated still onto a plane and warp it to simulate the requested model.
- Build depth with a near occluder, a readable subject and a quieter background at different distances. Establish a motivated key light, enough fill to reveal material and edge separation where needed. Ground objects with contact shadow, reflection or believable occlusion. Tune exposure before bloom. Check that highlights retain texture.
- For software, show the interface performing a specific task. Use the real screen when available, otherwise label the reconstruction. Give diagrams an input, a decision and a visible result. Offer a readable detail view if the scene uses a distant display. Avoid fabricated evidence.
- If an asset falls short, first change its construction, framing or source. Reduce the visible scope to something convincing when necessary and state the remaining limitation. Never conceal missing detail with more fog, glow or particles.

## 5. Build a complete interaction before scaling up

Follow the repository's guides and installed APIs. Keep copy, chapter order, camera targets, asset references and sound settings easy to edit. Separate content and semantic HTML from the renderer so important information survives a graphics failure.

For a new immersive 3D site with no chosen stack, prefer Next.js with strict TypeScript, Babylon.js, CSS, Web Audio when requested and Playwright for browser tests. Use GSAP ScrollTrigger and Lenis together only when they improve the desired motion. For simpler sites, start with native scrolling and CSS. Preserve an existing stack that can deliver the experience.

First implement the opening, the hardest transition, a readable destination and one complete interaction. Test them on desktop and portrait before repeating the pattern. Continue through the full requested experience.

### Choreograph scroll and camera

1. Use one persistent canvas for a continuous world. Keep headings, links, navigation, dialogs and essential details in HTML. Provide a labeled index, current chapter and a route to the primary action. Derive numbering and destinations from the ordered chapter data.
2. Choose one authoritative scroll position. Normalize it to progress from 0 to 1 over the actual scrollable distance, guarding zero height. Give each chapter a weighted interval based on reading time and interaction. Compute local progress as `clamp((progress - start) / (end - start), 0, 1)`. Recalculate on layout changes and keep the current subject in view.
3. Sample camera, object pose, lighting, motif, active text, navigation and sound parameters from that shared position. Coordinate updates in one frame loop. Avoid stacking scroll smoothing, long scrub delays and a second camera lag. Keep ambient motion time-based and separable from scroll state.
4. Plan entrance, readable hold and exit for each shot. Start with about a quarter of its travel for entry, half for reading and a quarter for exit. Adjust after testing. Let outgoing text clear before incoming text becomes dominant. Keep a visible anchor across the midpoint. No scroll position should leave the visitor staring at a blank frame.
5. Fit a continuous camera path through chosen key views. Match direction and speed at joins. Interpolate orientation without rolls or flips. Use a stable framing target, bound pointer parallax and test near-plane clipping. Compose separate camera targets for portrait where necessary.
6. Make the same position produce the same meaningful state from either direction. Derive visibility from ranges so a jump can skip several chapters safely. Cancel navigation easing on fresh user input. Test the exact frame before and after every reveal.
7. Give object manipulation a clear start, active state and exit. Limit drag capture to the control region, preserve page scrolling elsewhere and provide button or keyboard alternatives. When a modal opens, move focus inside, contain it there and support Escape. On close restore selection, focus and scroll. Keep hidden chapters out of the tab order.

### Use sound only when appropriate

- When a track or sound experience is requested, start silent. Offer a clear sound choice and persistent mute. Start or resume audio from a user gesture. Use the latest supplied edit, verify the served file and duration, and keep the experience usable if playback fails. If music is coming later, leave a configurable source and hide unavailable controls.
- Use one audio context and one playback clock. Let time advance the music while scroll changes smooth gain, filter cutoff and reverb send. Start distant, reveal clarity near proof, open up at the peak and soften the ending when it suits the track. Ramp parameter changes, use logarithmic frequency interpolation and keep enough headroom to avoid clipping.
- Avoid seeking or restarting on reversal, chapter jumps or mute. Synchronize stems only if real stems exist. Keep any audio-reactive change subtle and independent of readability. Test headphones or recorded output when available. Report separately what was heard and what was verified only through playback state.

### Preserve responsiveness

- Render useful HTML immediately. Load the first visible assets first, prepare the next scene in advance and defer detail media. If entry needs a loader, tie it to actual work, offer recovery and keep a lightweight route available. Never add a timer just to display a logo.
- For Babylon.js, detect support, attempt WebGPU where suitable, recover to WebGL 2 on initialization failure and provide a composed HTML or poster view if both fail. Test that view with the renderer disabled. Preserve the same work, links and actions.
- For immersive work, start with budgets of 3 MB critical transfer and 10 MB compressed 3D assets. Aim for 60 fps on capable desktops and 30–60 fps on supported phones. Measure actual transfer, frame time and stalls during first traversal. Describe the hardware or emulation used. Treat these as targets, never assumed results.
- Address the measured bottleneck. Resize and compress textures, reuse geometry, instance repeated objects, warm expensive shaders before a reveal and cull distant detail. Lower optional effects, shadows and render resolution before sacrificing the focal silhouette or text. Avoid per-frame layout reads, unnecessary component renders and repeated allocations.
- Pause hidden-tab work. Clean up render loops, event listeners, audio nodes, models and GPU resources. Check return from background and renderer failure.
- Respect reduced motion with stable key views, direct navigation and minimal transitions. Remove forced travel, parallax, pointer trails and looping distractions. Keep every action and all meaningful text accessible. Provide a pause option for sustained nonessential movement.

## 6. Verify the rendered result and revise it

Run the site and inspect actual output with available browser tools. A successful build alone cannot establish visual quality. Start with the weakest moment and keep fixing and retesting issues within scope.

| Pass | Exercise | Fix before moving on |
| --- | --- | --- |
| First impression | Cold load, warm reload, slow assets, fonts arriving late, sound off | Blank waits, layout jumps, unreadable identity, competing actions |
| Story | Capture every settled shot and the midpoint of each transition. Review them together at the same scale | Repeated silhouettes, empty gaps, lost motif, abrupt scale changes, text collisions |
| Motion | Scroll slowly, stop halfway, reverse, fling, jump via index, interrupt a jump and reload deep in the page | Drift, camera snaps, premature reveals, double easing, wrong active item |
| Interaction | Use mouse, touch where available, keyboard only, Escape, back, primary links, forms and project details | Dead controls, scroll traps, hidden focus, stale selection, invented success states |
| Responsive | Try 1440×900, 1280×720, 768×1024, 390×844 and 320×568, plus landscape and zoom | Lost subject, clipped content, fixed controls over text, horizontal overflow |
| Resilience | Exercise reduced motion, missing media, disabled graphics, background return and repeated open/close | Inaccessible proof, broken fallback, duplicate sound, accumulating resources |
| Production | Run applicable lint, type checks, tests and production build. Inspect the production version and available browser engines | Runtime errors, broken paths, hydration problems, unexpected downloads or new stalls |

For each visible defect, identify the exact viewport and state, change the underlying cause, recapture that state and inspect its neighbors. Watch motion live or in a recording as well as checking stills. Compare with the reference on hierarchy, timing, material quality, continuity and ease of use. Check the least polished chapter as carefully as the hero.

Finish when the full requested path works, the weakest frame has been reviewed, the mobile composition stands on its own and remaining blockers are explicit. Report what changed, how to preview it, which checks actually ran, and any assumptions, asset rights or untested environments that matter. Distinguish viewport simulation from physical-device testing. If visual inspection is unavailable, run the remaining checks and say what remains unverified. Keep publishing separate unless authorized.
