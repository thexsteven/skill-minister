// Kurze, selbst erzeugte Signale. Die Rohaufnahme bleibt für die Mundformen maßgeblich.
export function sound(samples: Buffer, start: Record<string, number>) {
  const hz = 48000;
  function ping(id: string, offset: number, pitch: number, volume = 0.053, duration = 0.27) {
    const first = Math.round((start[id] / 30 + offset) * hz);
    for (let i = 0; i < duration * hz; i++) {
      const t = i / hz;
      const phase = 2 * Math.PI * pitch * t;
      const envelope = Math.min(1, t * 260) * Math.exp((-6 * t) / duration);
      const note = Math.sin(phase) + 0.31 * Math.sin(phase * 2.013) + 0.17 * Math.sin(phase * 3.9);
      const pos = 2 * (first + i);
      samples.writeInt16LE(Math.round(samples.readInt16LE(pos) + 32767 * note * volume * envelope), pos);
    }
  }
  for (const [i, n] of [392, 494, 587].entries()) ping("flow", 8 + i * 3.1, n);
  ping("check", 12.43, 171, 0.068, 0.15);
  ping("check", 13.9, 587);
  for (let i = 0; i < 5; i++) ping("archive", 4 + i, i % 2 ? 744 : 667, 0.043, 0.084);
  ping("archive", 8.44, 218, 0.08, 0.19);
  for (const [i, t] of [10.8, 13.3, 15.2, 17.4].entries()) ping("series", t, 204 + i * 9, 0.058, 0.13);
  // Dieselbe Tonfolge wie die gezeichnete Kurve, einschließlich des Knicks.
  for (const [i, n] of [392, 494, 466, 554].entries()) ping("graph", 5.86 + i * 0.92, n, 0.06, 0.42);
  for (let i = 0; i < 4; i++) ping("containers", 8.4 + i * 0.53, 143 + i * 12, 0.079, 0.19);
  ping("containers", 20.8, 138, 0.095, 0.34);
  for (let j = 0; j < 3; j++) ping("compose", 7.4 + j, 558, 0.044, 0.11);
  for (let j = 0; j < 5; j++) ping("compose", 13.4 + j * 0.23, 330 + j * 55, 0.044, 0.22);
  ping("web", 8.35, 875, 0.053, 0.1);
  ping("web", 15.05, 557);
  ping("web", 20.55, 664);
  for (const [i, t] of [2, 3.3, 4.8, 6.9, 9, 13.1, 15.6].entries()) ping("finale", t, 392 * 2 ** (i / 12), 0.046);
  for (const [i, n] of [392, 494, 587, 784].entries()) ping("finale", 24.2 + i * 0.14, n, 0.071, 0.86);
}
