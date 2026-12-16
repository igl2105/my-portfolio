import { CreateAudioEngineAsync } from "@babylonjs/core/AudioV2/webAudio/webAudioEngine";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
// A decorrelated air layer accompanies faster travel. It shares the music
// context and the same mute and tab lifecycle, without shifting the song.
export async function wind(ctx: AudioContext, signal: AbortSignal) {
  if (signal.aborted) return;
  const engine = await CreateAudioEngineAsync({
    audioContext: ctx,
    disableDefaultUI: true,
    disableIOSRingerSwitchWorkaround: true,
    resumeOnInteraction: false,
    resumeOnPause: false,
  });
  if (signal.aborted) {
    engine.dispose();
    return;
  }
  signal.addEventListener("abort", () => engine.dispose(), { once: true });
  const noise = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const air = ctx.createBufferSource(),
    filter = ctx.createBiquadFilter(),
    amp = ctx.createGain();
  air.buffer = noise;
  air.loop = true;
  filter.type = "bandpass";
  filter.Q.value = 0.85;
  filter.frequency.value = 350;
  amp.gain.value = 0;
  air.connect(filter).connect(amp);
  const source = await engine.createSoundSourceAsync("wind", amp, {
    spatialEnabled: true,
    spatialPosition: new Vector3(0, 0, -1),
  });
  if (signal.aborted) return;
  air.start();
  return (p: number, speed: number, level: number) => {
    const v = Math.min(1, speed * 4);
    amp.gain.setTargetAtTime(level * (0.009 + 0.17 * v), ctx.currentTime, 0.12);
    filter.frequency.setTargetAtTime(240 + v * 990, ctx.currentTime, 0.24);
    source.spatial.position = new Vector3(Math.sin(18 * p), 0.2, -1);
  };
}
