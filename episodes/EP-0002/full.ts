import { execFileSync } from "node:child_process";
import { copyFileSync, cpSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { captions, toSrt } from "../../scripts/captions.ts";
import { falls, fps, impact, type Fall } from "../../scripts/minister.ts";
import { narration } from "../../scripts/narration.ts";
import { cached, segmentKey } from "../../scripts/voice.ts";
import { episodeRules } from "./record-full.ts";
import { sound } from "./sound.ts";
import { mouths as pilotMouths, speech, cue } from "./prepare.ts";

const src = "episodes/EP-0002";
const target = "dist/EP-0002";
const out = "exports/EP-0002";
const chapters: { id: string; title: string; text: string }[] = JSON.parse(
  readFileSync(`${src}/chapters.json`, "utf8"),
);
mkdirSync(`${target}/assets`, { recursive: true });
cpSync("dist/pilot/assets", `${target}/assets`, { recursive: true });
if (pilotMouths.length !== 1245) throw new Error("Pilot prüfen");
const mouths: string[] = [...pilotMouths];
const cues: Fall[] = [cue];
const start: Record<string, number> = { pilot: 0 };
const pcm = (file: string) =>
  execFileSync("ffmpeg", ["-v", "error", "-i", file, "-f", "s16le", "pipe:1"], { maxBuffer: 8_000_000 });
const audio = [pcm("dist/pilot/assets/voice.wav")];
const all: { text: string; startMs: number; endMs: number }[] = [...speech];
const rules = episodeRules();
const plan = [
  ["check", "Temperaturfeld", "faceplant_trip"],
  ["containers", "Speicherbereich", "faceplant_fold"],
  ["web", "Hostnamen", "faceplant_slide"],
] as const;
for (const { id, text } of chapters) {
  const part = cached(segmentKey(text, rules));
  if (!part || part.text !== text) throw new Error(`Aufnahme fehlt: ${id}`);
  const end = part.alignment.character_end_times_seconds.at(-1) ?? 0;
  const length = Math.ceil((end + (id === "finale" ? 1.5 : 0.4)) * 10) / 10;
  const offset = mouths.length;
  start[id] = offset;
  const dir = `.cache/EP-0002/${id}`;
  mkdirSync(`${dir}/assets`, { recursive: true });
  const result = narration(dir, part, length, 120);
  const track = pcm(`${dir}/assets/voice.wav`);
  const gain = ({ check: 1.24, graph: 1.1, finale: 1.1, compose: 0.88 } as Record<string, number>)[id] ?? 1;
  for (let i = 0; i < track.length; i += 2) track.writeInt16LE(Math.round(gain * track.readInt16LE(i)), i);
  audio.push(track);
  mouths.push(...result.mouths);
  const words = result.speech.map(w => ({
    text: w.text,
    startMs: w.startMs + Math.round((offset * 1000) / fps),
    endMs: w.endMs + Math.round((offset * 1000) / fps),
  }));
  all.push(...words);
  const event = plan.find(p => p[0] === id);
  if (event) {
    const word = words.find(w => w.text.startsWith(event[1]));
    if (!word) throw new Error(event[1]);
    cues.push({ start: Math.round((word.startMs * fps) / 1000) + 4 - falls[event[2]].hit, variant: event[2] });
  }
  console.log(id, offset, length);
}
const frames = mouths.length;
const duration = frames / fps;
// Sinnabschnitte an den tatsächlichen Wortgrenzen schneiden.
const breaks = new Set([
  "Büro,",
  "Verarbeiten,",
  "verspätet,",
  "passiert",
  "Netzwerke",
  "entgegen,",
  "gehört,",
  "muss,",
  "ein,",
]);
const joins = new Set(["Ofen die", "einem eigenen", "Dienste keine", "Wert mit", "Container und"]);
const blocks: (typeof all)[] = [[]];
for (const [i, w] of all.entries()) {
  if (joins.has(all[i - 1]?.text + " " + w.text)) blocks.push([]);
  blocks.at(-1)?.push(w);
  if (breaks.has(w.text) || /[.!?]$/u.test(w.text)) blocks.push([]);
}
const subs = blocks.flatMap(block =>
  captions({ words: block, durationMs: Math.round(duration * 1000), reviewText: false }),
);
for (const [i, s] of subs.entries()) {
  const line = s.text.replaceAll("\n", " ");
  const cuts = [...line.matchAll(/ /g)].map(m => m.index).filter(n => n < 36 && line.length - n <= 37);
  const mid = cuts.sort((a, b) => Math.abs(a - line.length / 2) - Math.abs(b - line.length / 2))[0];
  s.text = line.length < 34 || !mid ? line : line.slice(0, mid) + "\n" + line.slice(mid + 1);
  s.endMs = Math.min(subs[i + 1]?.startMs ?? duration * 1000, s.endMs + 150);
}
const srt = toSrt(subs);
writeFileSync(`${out}/EP-0002.srt`, srt);
writeFileSync(`${target}/assets/voice.vtt`, "WEBVTT\n\n" + srt.replace(/(\d\d:\d\d:\d\d),(\d{3})/g, "$1.$2"));
const samples = Buffer.concat(audio);
sound(samples, start);
if (samples.length !== frames * 3200) throw new Error("Abweichende Tonlänge");
execFileSync(
  "ffmpeg",
  ["-v", "error", "-y", "-f", "s16le", "-ar", "48000", "-ac", "1", "-i", "pipe:0", `${target}/assets/voice.wav`],
  { input: samples },
);
const data = { mouths, cues, start };
writeFileSync(`${out}/timing.json`, JSON.stringify({ start, frames, cues, words: all }));
console.log("Bilder", frames, "Dauer", duration, "Aufprall", cues.map(impact));
const thuds = cues
  .map(
    (cue, i) =>
      `<audio id="thud-${i}" class="clip" src="assets/thud.wav" data-start="${impact(cue) / fps}" data-duration="0.2" data-track-index="2"></audio>`,
  )
  .join("\n    ");
const scene = readFileSync(`${src}/scenes/full/index.html`, "utf8")
  .replaceAll("DURATION", String(duration))
  .replace("<!-- thuds -->", thuds)
  .replace("/* take */{}", JSON.stringify(data));
writeFileSync(`${target}/index.html`, scene);
for (const file of ["episode.js", "rooms.js"])
  copyFileSync(`${src}/scenes/full/${file}`, `${target}/assets/${file}`);
