# Development log

- Reviewed the supplied brief, both public sites and the reference's public script and desktop and portrait layouts. Observations are recorded in REFERENCE_ANALYSIS.md.
- Initialized the empty workspace and created original eagle, basalt and space imagery. Decided on one Babylon canvas, an independent HTML reading view and a shared progress controller. The primary work selection follows Vatsal's latest descriptions.
- Pending production materials include an authorized music track, confirmed LinkedIn address and original product captures. Use the original score and labeled diagrams until those are available.
## Implementation and refinement

1. Initialized strict TypeScript, Next.js, a locked dependency tree and a local font. Built and inspected the two connected opening environments using a scroll-driven camera, persistent canvas, adaptive audio and one continuous thread.
2. Added the decision graph, three display rigs, eagle and contact approach. Built keyboard navigation, a mobile layout, reading mode and the audio controls. Kept project details and all six chapters available in server-rendered HTML.
3. Corrected a node graph initialization failure, excessive sky emission, harsh asteroid normals, a missing WebGPU compute extension and blank SVG display textures on WebGPU. Checked the result on both renderer paths. The detail views retain SVGs. The 3D textures use WebP.
4. Added spatial wind on the single audio context, moved temporary music synthesis into a worker, and refined optics, light response, ring motion, contact transitions and the invoice walkthrough.
5. A fast first pass showed long frame intervals on first use. The loader now primes the material groups before entry. Repeated chart geometry uses instances. The interactive project selectors and modal previews retain independent selection state so closing a case study returns to the same camera stop.
6. The production build, type check and lint completed successfully. Local previews use loopback only. The public Vercel site has not been modified.

## Frame pacing before the mechanical eye revision

Windows, headless Chrome, WebGPU, production Next.js. The benchmark sampled animation-frame callbacks over a scripted 12.5-second full scroll in each direction. Values include browser scheduling. They do not measure frames presented on a physical phone.

| Viewport | Direction | Mean callbacks/s | 95th percentile interval | Longest interval | Intervals over 50 ms |
| --- | --- | ---: | ---: | ---: | ---: |
| 1440 × 900 | Forward | 137 | 12.3 ms | 43 ms | 0 |
| 1440 × 900 | Reverse | 108 | 18.2 ms | 36 ms | 0 |
| 390 × 844 emulated touch | Forward | 116 | 12.4 ms | 413 ms | 6 |
| 390 × 844 emulated touch | Reverse | 120 | 12.7 ms | 49 ms | 0 |

The initial desktop pass before warmup had 16 intervals over 50 ms and peaked at 364 ms. The revised build improved this sample. Hardware, shader cache, load and browser scheduling can affect comparisons. First-visit stalls still appeared in the emulated phone run.

Chrome recorded 1,648,441 desktop and 1,596,556 portrait encoded response bytes through readiness. On localhost those samples took 3.34 and 4.37 seconds. All nine files under public/images total 827,406 bytes. Geometry is generated locally. The 3 MB entry and 10 MB 3D asset budgets exclude any future commercial recording. JavaScript heap snapshots were 119 and 103 MB after the two desktop passes, and 95 and 84 MB after the two portrait passes. This is a short check, not a long-duration leak or GPU memory test.

[Desktop opening](docs/desktop.jpg) · [Phone layout](docs/portrait.jpg) · [Eagle in flight](docs/flight-study.jpg)
## Mobile follow-up

A standalone run of the initial portrait layout reached WebGPU readiness in 5.57 seconds. Its first scroll averaged 102 callbacks/s with seven intervals over 50 ms, peaking at 467 ms. These occurred around 6–14% and 66–69% progress. In reverse it averaged 118 callbacks/s and peaked at 37 ms.

The final phone warmup includes the asteroid and terrain overlap and the gallery and eagle overlap. It temporarily includes out-of-frame meshes during loading. On the same standalone test this version reached readiness in 5.59 seconds with 1,596,604 encoded bytes.

| Final portrait WebGPU test | Mean callbacks/s | 95th percentile interval | Longest interval | Intervals over 50 ms |
| --- | ---: | ---: | ---: | ---: |
| Forward | 106 | 13 ms | 400 ms | 6 |
| Reverse | 129 | 12.4 ms | 36 ms | 0 |

The difference is within plausible run-to-run variation. The two clusters of first-pass pauses remain visible in the timings. The emulation uses a Windows desktop GPU and does not establish physical phone performance.

Forcing WebGL 2 at the same portrait viewport reached readiness in 4.52 seconds with 1,482,849 encoded bytes. It averaged 113 callbacks/s forward with seven intervals above 50 ms and a 424 ms peak. In reverse it averaged 132 callbacks/s and peaked at 36 ms. Both renderers showed similar first-pass timing at the two transitions. Switching renderers alone did not resolve it.

## Verification of the original build

- Production build, ESLint and strict TypeScript checks passed.
- Chrome passed all nine Playwright tests against the production server in 1.3 minutes. These cover one audio context and a changing filter, an unavailable recording, chapter and camera continuity, desktop navigation and project dialogs, WebGL resizing and scrolling, touch navigation, reduced motion and graphics failure, simulated WebGL context loss and restoration, and the JavaScript-free reading view.
- Edge 159 on WebGPU, Firefox 162 on WebGL 2 and Playwright WebKit 27.2 on WebGL 2 reached the contact email from the opening with no reported console or page errors.
- Physical phone and Safari testing, long-duration GPU profiling and a listening review remain unverified. See [the implementation report](FINAL_REPORT.md) for release notes.
## Mechanical eye and Edge Vision revision

Removed the suspended blocks. Modeled a curved eagle iris, rotating dials, stepped barrel and ridged focus ring. Redirected the light trail around the lens. Replaced the Edge Vision diagram with a fictional hotel camera frame. Its caption and alternative text identify the simulation. The gallery rings sit farther behind the screens to keep the image readable.

The revised production build and lint passed. Inspected Chrome desktop WebGPU and phone-sized WebGL 2 screenshots and ran the desktop project navigation and sound test with new assertions for the simulated image, caption and accessible description. One desktop sample reported 2,285,911 encoded resource bytes. The nine files in public/images now occupy 1,466,597 bytes. The earlier full performance profile predates this revision.

[Mechanical eye](docs/optic.jpg) · [Phone composition](docs/optic-mobile.jpg) · [Camera screen](docs/edge-vision.jpg) · [Generation prompts](docs/IMAGE_PROMPTS.md)

## Earlier eight-stage production preview

Added the original Sattva Homes residence as a 149,008-byte mesh file, three portfolio finish options, turntable controls and a roof-off view. Chapter 07 provides contact details. Chapter 08 combines current work at ThreeDot with four service descriptions and a reactive sculpture. The service copy draws from the supplied bio and project descriptions.

The local recording matches the supplied MPEG file byte for byte. Chrome decoded 200.005 seconds. The automated test observed one music resource request, one music source, a running audio clock and a changing low-pass cutoff across the journey. The file loads on sound opt-in. The local audio configuration and recording are excluded from version control and Vercel uploads. The private ZIP includes both. Public distribution remains unconfirmed.

The updated production build, type check and lint passed. All ten production tests passed on Chrome with CHECK_RECORDING=true, including changing finishes, showing the plan, rotating the house and exploring services. A desktop run measured 2,439,370 encoded resource bytes at entry before sound activation. Reviewed desktop WebGPU and phone-sized WebGL 2 frames. The earlier six-chapter timing profiles are historical. Physical devices, final listening and public deployment remain outside the verified results.

[House](docs/sattva.jpg) · [Roof off](docs/plan.jpg) · [Services](docs/services.jpg) · [Mobile house](docs/sattva-mobile.jpg) · [Mobile services](docs/services-mobile.jpg)

## Shipped finale and edited audio

The chapter order now runs from The work through Sattva Homes, Services, What’s next and Shipped. The original fifth chapter is now eighth. The reading view, chapter rail, index, keyboard, soundtrack presets, camera and scroll reversals all follow this order.

The services processor uses four animated circuits, one per service. The contact globe uses a NASA Black Marble night map and a pulse in Gujarat. The arcs are decorative. The eagle appears only in the final chapter and flies across a sunrise panorama. The red path tapers away toward the horizon.

The new 17.15.06 MPEG edit replaces the earlier recording. The input and local soundtrack have matching SHA-256 hashes. Chrome decoded 188.317 seconds and observed one audio resource request, one song and one running audio context across the chapter changes. The track starts after a sound gesture. The earlier 200-second track is no longer included.

All ten production tests passed, including the added forward and reverse flight assertions. The test sampled 2,884,562 encoded resource bytes on desktop before enabling audio. Visual inspection covered desktop WebGPU and phone-sized WebGL 2. The last visual adjustment moves the end of the light trail away from the project links. Physical mobile testing and a listening review remain open. Nothing was published.

[Services](docs/services.jpg) · [Contact](docs/contact.jpg) · [Shipped](docs/flight-study.jpg) · [Mobile finale](docs/flight-mobile.jpg)

## 17 December 2026

The experience waits for an explicit audio choice. Muted entry makes no recording request. The 17.15.06 edit matches the supplied file byte for byte. Chrome decoded a single 188.317-second recording. The chapter cutoffs remain 350, 1500, 5000, 18000, 12000, 5000, 1500 and 350 Hz. A simulated missing recording produced a silent retry state and playback recovered on retry.

Native scrolling now drives the camera with exponential damping at 2.6 per second. The eight existing chapters and the rear view of the eagle are preserved. The production build, lint, type checking and all 12 Playwright checks passed. Desktop and emulated phone previews covered entry, forward and reverse input and the finale. Public deployment, physical phone testing and a listening review remain separate.

### Chapter 02 and the sky

The [falling feather](docs/feather.jpg) has 930 individually modeled barbs on desktop and 550 on the [lighter mobile setting](docs/feather-mobile.jpg). The crimson pulse travels along the quill. The plume separates as the graph appears. Cloud layers continue moving while the visitor pauses. The entry view uses a separate CSS drift that respects reduced motion.

The build, lint and type checks passed after these changes. Five targeted production tests passed. Chrome previews covered WebGPU desktop and WebGL 2 at phone size, including entry, the pause at Chapter 02, the approach to Chapter 03 and the return. A [muted recording](docs/feather-flight.webm) shows the transition.

## 19 December 2026

In Chapter 02, [Cyber Ronin](docs/ronin.jpg) holds a left guard until scroll progress reaches 0.19. The blade disappears as a [red and white arc](docs/ronin-arc.jpg) sweeps across the cube in 68 ms. The flash fades by 120 ms, then the cube separates over 150 ms. Returning past 0.168 rejoins the cube and resets the guard without a second flash. The [mobile composition](docs/ronin-mobile.jpg) keeps the scene above the copy. The [muted recording](docs/ronin-slash.webm) shows the strike at two scroll speeds.

The production build, lint, TypeScript and all 12 Playwright checks passed. Chrome rendered the new scene on WebGPU and WebGL 2. Tests covered sound opt-in, chapter navigation, reverse scroll, reduced motion and context restoration. The recording and audio timeline stayed unchanged. Mobile checks used emulated viewports.

### Chapter 02 · The strike, choreographed

The standing swing above has been replaced by a full attack. From scroll progress 0.15 to 0.187 Cyber Ronin draws the sword up and coils away from the cube. At 0.19 he steps in from [the raised guard](docs/ronin-raise.jpg) and [cuts through the cube](docs/ronin-cut.jpg) 620 ms later. The blade loops down his left side, passes level through the lettering and rises on the far side to rest by his right shoulder. The seam burns for about half a second before the halves part, and he [rises](docs/ronin-stance.jpg) with the sword in one hand. Returning past 0.16 rewinds the move without flash or sparks. A fast scroll plays the rest at 2.4 times the speed. The [recording](docs/ronin-strike.webm) still shows the first version of this strike.

The real blade stays visible throughout and its trail follows its true path. Tests check that the sword stays within two degrees of the seam while it is inside the cube, that feet never sink below the ground and that no limb stretches past its bones.

The swing follows notes on sword grip and a motion-capture study of iaido. The first version had six peaks in blade speed and froze for a tenth of a second in the cube, which read as a stutter. The blade now has one peak, just before the moment of impact. Hips peak first, then the chest, then the blade. He turns his chest to the cube, so both wrists bend 26 degrees at most, where the right one had folded past 100. Tests cover the single swell of speed, the order of the joints and the wrists.

All 23 Playwright checks, lint and TypeScript passed. Chrome showed the same sequence on WebGPU and WebGL 2. The production build and the frame rates here were last checked on the first version of the strike. On the development machine it ran at about 160 fps on desktop. An emulated phone ran at about 46 fps with a 4x CPU slowdown and 20 to 27 fps with a 6x slowdown. Physical phones have not been tested.

### Chapter 04 · Finance & Voice Agents

The [AI Operator](docs/operator.jpg) now reaches for the console as the visitor scrolls. The draft lifts off the display and the waveform follows the moving headset microphone. The motion reverses with the scroll position. View project still opens the approval diagram. The invoice is illustrative and the waveform does not record or play speech.

The production build, lint, TypeScript and five targeted Playwright tests passed. Chrome checks covered the desktop WebGPU scene, WebGL 2, [emulated phone](docs/operator-mobile.jpg) and tablet framing, the project dialog and reduced motion. A [muted recording](docs/operator.webm) shows the transition between the three projects.

### Chapter 08 · Shipped

The eagle has been rebuilt and now flies a planned route. It overtakes from the left in a right-hand bank, drops across the sun, climbs through a left turn and rolls out into a steady glide above the horizon. The [climbing turn](docs/flight-study.jpg) shows the jointed wings and their separate flight feathers. The red thread that led through the site now trails from its tail. On a [phone](docs/flight-mobile.jpg) the eagle rises from below and the thread passes beside the text. The flight runs on its own clock, so it also plays in full after a jump to the last chapter. Scrolling back sends the eagle out of frame.

The production build, lint, TypeScript and all 14 Playwright checks passed, including two new ones for the flight path. Chrome rendered the scene on WebGPU and WebGL 2, at desktop size and in an emulated phone viewport. One desktop sample measured about 3 ms of CPU time per frame. Physical phones remain untested.
