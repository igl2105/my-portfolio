# Vatsal Vachhani · Flight

An eight-chapter personal portfolio built with Next.js, strict TypeScript, Babylon.js, native scrolling and Web Audio. No accounts, analytics or backend services are needed.

## Run locally

Use Node.js 24 and npm. In PowerShell, from the project directory, run the following commands for a fresh checkout.

```powershell
npm ci
npm run dev -- --hostname 127.0.0.1 --port 3100
```

Open [the development site](http://127.0.0.1:3100). Scroll, choose a chapter at the right edge or open Index. The left and right arrow keys jump chapters. Tab navigates controls. Escape closes dialogs. Once loading finishes, choose **Enter with sound** or **Enter muted**. Change that choice from the top bar. Hover over or focus the sound control to reach the volume slider.

The introduction waits for a choice. Reading view is available in Index and opens after the same choice when motion is reduced or the renderer is unavailable. Without JavaScript the page provides silent HTML. The three project illustrations open into case studies. The original deployment remains independent.

## Additional chapters

Select 05 for Sattva Homes. Compare finishes, rotate the model or select Floor plan. Chapter 06 presents current work and four services. Each service lights a different circuit on the VV processor. Chapter 07 locates Gujarat on a globe with illustrative routes and provides contact links. The eagle enters only after leaving 07 for Shipped, the eighth and final chapter. Reverse scroll returns to the contact view.

## Test the production build

```powershell
npm run lint
npm run typecheck
npm run build
npm start -- --hostname 127.0.0.1 --port 3200
```

From a second terminal with Chrome installed, run the suite against [the production preview](http://127.0.0.1:3200).

```powershell
$env:BASE_URL='http://127.0.0.1:3200'
npm test
$env:URL='http://127.0.0.1:3200/'
node tests/capture.mjs 0 .08 .21 .386 .528 .596 .662 .791 .86 .991 1.129 1.3
node tests/capture.mjs mobile 0 .21 .386 .528 .791 .991 1.3
```

The optional cross-browser smoke check uses installed Edge and Playwright's Firefox and WebKit builds. For the Windows test setup used here, run the following in that same terminal.

```powershell
$env:PLAYWRIGHT_BROWSERS_PATH="$PWD/node_modules/.cache/test-browsers"
npx playwright install firefox webkit
node tests/browsers.mjs
```

## Personalize the content

Edit `src/data/content.ts` for chapter copy, projects, social links and contact details. The personal GitHub link matches Vatsal's existing site. Add a verified LinkedIn URL to the profiles list when available.

The first two projects use SVG diagrams and matching WebP textures. Edge Vision uses the same simulated WebP frame in both views. To update the imagery, use a 16∶9 crop in `public/images` and edit the art, caption and alternative text fields in `src/data/content.ts`. Remove confidential details before publishing.

## Change the soundtrack

The local copy includes the edited 17.15.06 WhatsApp recording. Choose **Enter with sound** to start playback. The MP3 is fetched on demand. The project keeps the recording and local audio setting out of Git and Vercel uploads. Keep the source archive private. Confirm permission to distribute the track before changing those exclusions. To change the recording, place an authorized audio file at `public/audio/score.mp3` or set `NEXT_PUBLIC_SOUNDTRACK` in `.env.local` to override this default.

```dotenv
NEXT_PUBLIC_SOUNDTRACK=/audio/score.mp3
```

Restart development or rebuild production. Files in `public` are publicly accessible in a deployment regardless of the environment setting. Keep recordings without web distribution rights out of all deployments. If the track is missing or cannot be decoded, playback stays silent and the sound control offers **Retry audio**. For stems, set the soundtrack array in `src/audio/timeline.ts` to time-aligned files and give each an optional eight-value levels array. Keep the files at the same length and leave headroom for their sum.

## Vercel

Import the project root as a Next.js project, install with `npm ci`, use `npm run build`, and retain the framework's output directory setting. Use Node 24. No environment variables are required for the supplied build. A Git checkout or Vercel upload excludes the private MP3. For audio on a deployment, provide an authorized recording at the configured URL. Verify the preview URL on the target phones and desktop browsers before publishing to a custom domain. No public deployment has been made.

See [reference findings](REFERENCE_ANALYSIS.md), [architecture](ARCHITECTURE.md), [asset notes](ASSET_MANIFEST.md) and [verification log](DEVELOPMENT_PROGRESS.md).
## Measure frame pacing

Run `node tests/performance.mjs` with the production preview on port 3200. The benchmark drives one 12.5-second scroll in each direction on desktop and again at a phone-sized touch viewport. It reports browser animation frame intervals, approximate JavaScript heap snapshots and the encoded response bodies available at readiness. Repeated measurements can vary with browser caches, GPU driver, screen refresh rate and other applications. For actual mobile performance use a real device. The headless measurement cannot establish presented frames on a phone.

