import { chapters, chapterAt } from "../data/content";
// Low-pass cutoff (Hz), music gain, reverb send.
const low = [350, 0.3, 0.7];
const mediumLow = [1500, 0.5, 0.45];
const medium = [5000, 0.75, 0.25];
const sattva = [12000, 0.74, 0.22];
const presets = [
  low,
  mediumLow,
  medium,
  [18000, 0.9, 0.1],
  sattva,
  // Return through the opening tones without raising gain after Sattva.
  [medium[0], sattva[1], medium[2]],
  mediumLow,
  low,
];
export function settings(p: number) {
  const k = chapterAt(p),
    i =
      p < chapters[k].stop
        ? Math.max(0, k - 1)
        : Math.min(chapters.length - 2, k);
  const u = Math.min(
    1,
    Math.max(
      0,
      (p - chapters[i].stop) / (chapters[i + 1].stop - chapters[i].stop),
    ),
  );
  const f = u * u * (3 - 2 * u);
  return presets[i].map((val, j) =>
    j === 0
      ? val * (presets[i + 1][j] / val) ** f
      : val * (1 - f) + presets[i + 1][j] * f,
  );
}
type Track = { url: string; levels?: number[] };
const song = process.env.NEXT_PUBLIC_SOUNDTRACK || "/audio/score.mp3";
export const soundtrack: Track[] = [{ url: song }];
export async function decodeTracks(
  tracks: Track[],
  decode: (data: ArrayBuffer) => Promise<AudioBuffer>,
  signal: AbortSignal,
) {
  return Promise.all(
    tracks.map(async (track) => {
      const r = await fetch(track.url, { signal, cache: "no-cache" });
      if (!r.ok) throw Error("Audio unavailable");
      return decode(await r.arrayBuffer());
    }),
  );
}
