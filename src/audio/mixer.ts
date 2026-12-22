import { chapterAt } from "../data/content";
import { settings, decodeTracks, soundtrack } from "./timeline";
export class Mixer {
  private ctx?: AudioContext;
  private air?: (p: number, speed: number, level: number) => void;
  private mix?: (p: number, speed: number, dialog: boolean) => number;
  private master?: GainNode;
  private volume = 0.72;
  private sources: AudioBufferSourceNode[] = [];
  private abort = new AbortController();
  enabled = false;
  private load?: () => Promise<void>;
  private loading?: Promise<void>;
  setVolume(v: number) {
    this.volume = v;
    this.level();
  }
  private level() {
    if (this.master && this.ctx)
      this.master.gain.setTargetAtTime(
        this.enabled ? this.volume : 0,
        this.ctx.currentTime,
        0.045,
      );
  }
  async toggle() {
    if (!this.ctx) {
      const ctx = (this.ctx = new AudioContext());
      const start = ctx.resume();
      this.build(ctx);
      await start;
    } else if (this.ctx.state === "suspended") await this.ctx.resume();
    if (!this.sources.length && this.load) {
      const ctx = this.ctx;
      const pending = (this.loading ??= this.load());
      try {
        await pending;
      } finally {
        this.loading = undefined;
      }
      if (this.abort.signal.aborted) return false;
      void import("./environment")
        .then((m) => m.wind(ctx, this.abort.signal))
        .then((update) => {
          this.air = update;
        })
        .catch(() => {
          /* music can play without the optional wind layer */
        });
    }
    this.enabled = !this.enabled;
    this.level();
    return this.enabled;
  }
  private build(c: AudioContext) {
    const bus = c.createGain(),
      lp = c.createBiquadFilter(),
      hp = c.createBiquadFilter(),
      eq = c.createBiquadFilter(),
      bass = c.createBiquadFilter(),
      dry = c.createGain(),
      wet = c.createGain(),
      verb = c.createConvolver(),
      output = c.createGain(),
      pan = c.createStereoPanner(),
      limiter = c.createDynamicsCompressor(),
      meter = c.createAnalyser();
    const master = (this.master = c.createGain());
    master.gain.value = 0;
    lp.frequency.value = 350;
    lp.Q.value = -3;
    hp.type = "highpass";
    hp.frequency.value = 32;
    eq.type = "peaking";
    eq.frequency.value = 1300;
    eq.Q.value = 0.8;
    eq.gain.value = 1.1;
    bass.type = "lowshelf";
    bass.frequency.value = 155;
    bass.gain.value = 2;
    limiter.threshold.value = -10;
    limiter.ratio.value = 5;
    limiter.attack.value = 0.01;
    meter.fftSize = 512;
    const impulse = c.createBuffer(2, c.sampleRate * 3, c.sampleRate);
    for (let i = 0; i < 2; i++) {
      const channel = impulse.getChannelData(i);
      for (let k = 0; k < channel.length; k++)
        channel[k] = (Math.random() * 2 - 1) * (1 - k / channel.length) ** 3;
    }
    verb.buffer = impulse;
    bus.connect(hp).connect(bass).connect(lp).connect(eq);
    eq.connect(dry).connect(output);
    eq.connect(verb).connect(wet).connect(output);
    output
      .connect(pan)
      .connect(limiter)
      .connect(meter)
      .connect(master)
      .connect(c.destination);
    const data = new Uint8Array(meter.frequencyBinCount);
    const gains: GainNode[] = [];
    const play = (buffers: AudioBuffer[]) => {
      if (this.abort.signal.aborted) return;
      const when = c.currentTime + 0.09;
      const length = Math.min(...buffers.map((b) => b.duration));
      buffers.forEach((buffer) => {
        const src = c.createBufferSource(),
          g = c.createGain();
        src.buffer = buffer;
        src.loop = true;
        src.loopEnd = length;
        src.connect(g).connect(bus);
        src.start(when);
        this.sources.push(src);
        gains.push(g);
      });
    };
    // Never switch recordings on a missing file, timeout or decode failure.
    this.load = async () => {
      const fetchAbort = new AbortController();
      const cancel = () => fetchAbort.abort();
      const deadline = setTimeout(cancel, 18000);
      this.abort.signal.addEventListener("abort", cancel, { once: true });
      try {
        const buffers = await decodeTracks(
          soundtrack,
          (data) => c.decodeAudioData(data),
          fetchAbort.signal,
        );
        play(buffers);
      } finally {
        clearTimeout(deadline);
        this.abort.signal.removeEventListener("abort", cancel);
      }
    };
    this.mix = (p, speed, dialog) => {
      const [freq, gain, mix] = settings(p),
        now = c.currentTime;
      const set = (param: AudioParam, value: number, time = 0.15) =>
        param.setTargetAtTime(value, now, time);
      set(
        lp.frequency,
        dialog
          ? 420
          : Math.min(
              c.sampleRate * 0.46,
              freq * (1 - Math.min(0.57, speed * 0.62)),
            ),
      );
      set(output.gain, gain * (dialog ? 0.32 : 1), 0.19);
      set(wet.gain, mix);
      set(dry.gain, 1 - mix * 0.78);
      set(pan.pan, Math.sin(p * 16) * 0.092);
      gains.forEach((g, i) =>
        set(g.gain, soundtrack[i]?.levels?.[chapterAt(p)] ?? 1, 0.4),
      );
      if (!this.enabled) return 0;
      meter.getByteFrequencyData(data);
      return (data[1] + data[2] + data[3]) / 765;
    };
  }
  update(p: number, speed: number, dialog: boolean) {
    this.air?.(p, speed, this.enabled && !dialog ? this.volume : 0);
    return this.mix?.(p, speed, dialog) ?? 0;
  }
  visibility(hidden: boolean) {
    if (this.ctx) {
      if (hidden) void this.ctx.suspend();
      else if (this.enabled) void this.ctx.resume();
    }
  }
  dispose() {
    this.abort.abort();
    this.sources.forEach((s) => s.stop());
    if (this.ctx && this.ctx.state !== "closed") void this.ctx.close();
  }
}
