// Originale Geräusche und gezupftes Motiv. Keine Samples oder Laufzeit-Zufallswerte.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const rate = 48000;
const take: { anchors: number[]; spans: number[][]; cuts?: number[] } | null =
  process.argv[2] ? JSON.parse(readFileSync(process.argv[2], "utf8")) : null;
const samples = new Float32Array((take?.cuts ? take.cuts[take.cuts.length - 1] / 30 : 25) * rate * 2);
const beats = [0, 1.32, 4.3, 6, 8.52, 10.12, 14, 16, 17.55, 20, 25];
const times: number[] = take?.anchors ?? beats;
let opening = true;
let seed = 1702;
function cue(at: number) {
  const i = beats.findIndex(b => b > at);
  if (!opening || i < 1) return at;
  return times[i - 1] + ((at - beats[i - 1]) / (beats[i] - beats[i - 1])) * (times[i] - times[i - 1]);
}

function effect(at: number, duration: number, gain: number, from: number, to: number,
  noise = 0, pan = 0, decay = 5) {
  const first = Math.round(cue(at) * rate);
  let phase = 0;
  let filtered = 0;
  for (let i = 0; i < duration * rate; i++) {
    const u = i / (duration * rate);
    const hz = from + (to - from) * u;
    phase += (2 * Math.PI * hz) / rate;
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    filtered += ((seed / 2147483648 - 1) - filtered) * Math.min(1, hz * 6 / rate);
    const tone = Math.sin(phase) + 0.21 * Math.sin(2.01 * phase) + 0.08 * Math.sin(3 * phase);
    const env = Math.min(1, i / 158, 20 * (1 - u)) * Math.exp(-decay * u);
    const sample = gain * env * ((1 - noise) * tone + noise * filtered * 2);
    const j = 2 * (first + i);
    if (j >= samples.length) break;
    samples[j] += sample * Math.sqrt(1 - pan);
    samples[j + 1] += sample * Math.sqrt(1 + pan);
  }
}
function clack(at: number, pan: number, gain = 0.27) {
  effect(at, 0.14, gain, 235, 86, 0.23, pan);
  effect(at + 0.009, 0.08, gain * 0.7, 3300, 620, 0.91, pan);
  effect(at + 0.038, 0.085, gain * 0.36, 615, 408, 0.38, pan);
}
function rip(at: number, duration: number, pan: number) {
  for (let i = 0; i < 21; i++) {
    effect(at + (i * duration) / 21, 0.046, 0.048 + 0.05 * Math.sin(i / 7),
      3320 + 740 * Math.cos(i), 700, 1, pan);
  }
}
function slide(at: number, pan: number) {
  effect(at, 0.31, 0.17, 430, 3250, 1, pan, 1.4);
  effect(at + 0.19, 0.23, 0.11, 2090, 310, 1, -pan);
}

// Bildschirm, Klebeband und ein schwerer Karton. Die Pause vor dem Stempel bleibt frei.
effect(0.06, 0.31, 0.13, 587, 587);
effect(0.17, 0.5, 0.12, 880, 880);
rip(1.04, 0.34, -0.3);
slide(1.56, -0.45);
effect(2.66, 0.43, 0.06, 530, 114, 0.1, -0.4, 0.7);
effect(3.12, 0.7, 0.38, 101, 34, 0.05, -0.2);
clack(3.12, -0.26);
rip(3.18, 0.13, -0.26);
clack(4.3, 0.12, 0.42);
clack(4.51, 0.12, 0.13);
slide(5.72, 0.3);

// Eigenes kurzes Pizzicato-Motiv. Nur in den mittleren Einstellungen.
const phrase = [50, 0, 57, 62, 0, 65, 64, 0, 46, 0, 53, 58, 0, 62, 0, 0,
  43, 0, 50, 55, 0, 58, 0, 57, 45, 0, 52, 57, 61, 0, 64, 0];
for (const [i, note] of phrase.entries()) {
  if (!note) continue;
  const hz = 440 * 2 ** ((note - 69) / 12);
  const at = 6.05 + i * 0.351;
  effect(at, 0.44, 0.044, hz, hz * 0.996, 0.035, 0.22, 6);
  effect(at + 0.018, 0.25, 0.015, hz * 2, hz * 2, 0, -0.3);
  if (i % 8 === 0) effect(at, 0.81, 0.063, hz / 2, hz / 2);
}
rip(7.46, 0.26, 0.53);
effect(7.54, 0.23, 0.047, 1270, 1270, 0, 0.4, 1);
effect(7.79, 0.22, 0.043, 840, 840, 0, 0.4, 1);
clack(8.32, 0.54, 0.22);
effect(8.48, 0.19, 0.074, 331, 880, 0.1, 0.66);
for (let i = 0; i < 5; i++) clack(8.84 + i * 0.126, 0.68, 0.078);
slide(9.84, -0.31);
effect(10.73, 0.66, 0.17, 650, 2520, 1, -0.51, 2);
effect(10.79, 0.42, 0.15, 107, 74, 0.17, -0.25);
effect(11.33, 0.53, 0.055, 1245, 1245, 0, 0.3);
effect(11.36, 0.37, 0.029, 1967, 1967, 0, 0.3);
slide(13.79, -0.5);
clack(14.21, -0.38);
rip(14.96, 0.24, -0.35);
for (const [i, hz] of [440, 554.37, 659.25, 880].entries()) {
  effect(15.27 + i * 0.067, 0.69, 0.065, hz, hz, 0, -0.28);
}

// Sackkarre, Nachquietschen und Rücklauf. Papier ins Eingangsfach.
slide(17.39, 0.45);
for (let i = 0; i < 12; i++) clack(17.68 + i * 0.104, 0.6 - i / 20, 0.062);
effect(18.71, 0.51, 0.066, 878, 1431, 0.11, 0.42, 1.8);
effect(19.21, 0.34, 0.05, 1318, 920, 0.1, 0.42);
for (let i = 0; i < 8; i++) effect(20.13 + i * 0.122, 0.149, 0.061,
  1370 - i * 80, 320, 0.27, 0, 1);
slide(20.97, -0.41);
clack(21.33, 0, 0.25);
rip(22.19, 0.28, 0.31);
slide(22.58, 0.35);
clack(23.02, 0.37);
effect(23.19, 1.58, 0.092, 739.99, 739.99, 0, 0.11);
effect(23.19, 1, 0.042, 1112, 1112, 0, -0.07);
// Der Vorspann benutzt weiterhin seine eigenen Anker. Danach liegen alle
// Geräusche direkt auf den Wortmarken des vollständigen Takes.
if (take?.cuts) {
  opening = false;
  const at = (i: number) => take.spans[i][0];
  const bell = (t: number, hz: number, pan = 0) => {
    effect(t, 0.48, 0.087, hz, hz * 0.999, 0, pan);
    effect(t, 0.19, 0.029, hz * 2.01, hz * 2, 0, -pan);
  };
  for (const word of [54, 69, 78, 100, 145, 169, 198, 249, 266, 348, 378, 460, 515,
    546, 592, 628, 655, 673, 727, 747, 790]) slide(at(word), word % 2 ? -0.3 : 0.3);
  for (const word of [106, 174, 181, 270, 293, 353, 356, 435, 638, 691, 696, 796]) {
    rip(at(word), 0.22, -0.23);
  }
  for (const word of [62, 156, 159, 213, 284, 616, 644]) {
    const n = word === 159 ? 15 : 5;
    for (let i = 0; i < n; i++) {
      effect(at(word) + i * 0.161, 0.19, 0.067, 280 + 21 * i, 570 + 36 * i, 0.03, i / n - 0.5);
    }
  }
  for (const word of [96, 123, 184, 262, 287, 388, 401, 410, 416, 444, 482, 557, 581, 666,
    704, 735, 783, 797, 804]) {
    const t = at(word) + (word === 123 ? 0.58 : word === 804 ? 0.18 : 0.1);
    clack(t, 0.16, word === 804 ? 0.44 : 0.21);
    if ([123, 184, 581, 666, 704, 797, 804].includes(word)) {
      effect(t, 0.55, 0.23, 149, 43, 0.19);
    }
  }
  for (const word of [460, 494, 567, 644]) {
    for (let i = 0; i < 13; i++) clack(at(word) + i * 0.093, 0.28 * Math.sin(i), 0.047);
  }
  for (const word of [132, 186, 225, 258, 317, 465, 536, 649, 709, 722, 739, 752, 757, 761, 765]) {
    bell(at(word), word % 2 ? 587 : 739);
    bell(at(word) + 0.143, word % 2 ? 880 : 1109, 0.2);
  }
  for (const word of [128, 198, 333, 592, 747]) {
    for (const [i, note] of phrase.entries()) {
      if (!note) continue;
      const hz = 440 * 2 ** ((note - 69) / 12);
      effect(at(word) + i * 0.314, 0.6, 0.035, hz, hz * 0.997, 0.01, 0.25, 6);
    }
  }
  // Ein einzelnes Faxzeichen, dann Platz für die Antwort und den Schlussstempel.
  effect(at(784) - 0.27, 0.16, 0.061, 1295, 1295);
  for (const [i, hz] of [440, 554.37, 659.25, 880].entries()) bell(take.spans[804][1] + 0.1 + i * 0.14, hz);
}
execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "f32le", "-ar", String(rate),
  "-ac", "2", "-i", "pipe:0", "-c:a", "pcm_s16le", process.argv[3] ?? "effekte.wav"],
  { input: Buffer.from(samples.buffer) });
