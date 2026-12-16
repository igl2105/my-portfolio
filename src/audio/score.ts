// Original 16-bar ambient score. Periodic components are quantized to the loop
// duration and the decays wrap into the start to avoid clicks at the seam.
export function synthesize() {
  const rate = 24000,
    step = 0.4,
    n = 128,
    seconds = n * step;
  const left = new Float32Array(Math.round(rate * seconds)),
    right = new Float32Array(left.length);
  const chords = [
    [38, 45, 53, 57, 64],
    [34, 41, 50, 57, 60],
    [41, 48, 55, 57, 64],
    [36, 43, 52, 55, 62],
  ];
  const key = [0, 1, 2, 3, 0, 1, 3, 0];
  function note(
    start: number,
    midi: number,
    duration: number,
    amp: number,
    attack: number,
    pan: number,
    bell = false,
  ) {
    const hz = 440 * 2 ** ((midi - 69) / 12),
      offset = Math.floor(start * rate);
    for (let j = 0; j < duration * rate; j++) {
      const time = j / rate,
        k = (offset + j) % left.length;
      const phase = 2 * Math.PI * hz * time;
      const env = Math.min(1, time / attack) * (1 - time / duration) ** 2;
      const tone =
        (Math.sin(phase) +
          0.4 * Math.sin(phase * 1.003) +
          0.26 * Math.sin(phase * (bell ? 2.994 : 2.002)) +
          0.1 * Math.sin(phase * 4.01)) *
        env *
        amp;
      left[k] += tone * (1 - pan);
      right[k] += tone * (1 + pan);
    }
  }
  key.forEach((c, i) => {
    const chord = chords[c],
      start = i * step * 16;
    chord.forEach((m, j) =>
      note(
        start + j * 0.06,
        m,
        9,
        j === 0 ? 0.126 : 0.039,
        1.6,
        j % 2 ? 0.23 : -0.23,
      ),
    );
    for (let j = 0; j < 16; j++) {
      const time = start + step * j;
      if (j % 4 === 0) note(time, chord[0] - 5, 0.78, 0.12, 0.04, 0);
      if ([0, 3, 7, 10, 12].includes(j)) {
        const pitch = chord[2 + ((i + j) % 3)] + 12;
        note(time, pitch, 2.9, 0.048, 0.018, Math.sin(j) * 0.48, true);
        note(time + 0.6, pitch, 2.6, 0.022, 0.04, -0.3, true);
      }
    }
  });
  return [left, right];
}
