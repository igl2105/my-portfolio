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
