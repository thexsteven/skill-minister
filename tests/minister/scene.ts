import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { captions, toSrt } from "../../scripts/captions.ts";
import { words } from "../../scripts/elevenlabs-timing.ts";
import { fps, impact, mouthShape, type Fall } from "../../scripts/minister.ts";
import { voiceTake } from "../../scripts/voice.ts";

const directory = "dist/minister";
const take = voiceTake.parse(JSON.parse(readFileSync("exports/minister/sarkastisch.json", "utf8")));
const leadMs = 200;
const length = 10;
const cues: Fall[] = [{ start: 63, variant: "minister_faceplant" }];
const speech = words(take.alignment, length * 1000 - leadMs)
  .filter(w => !w.text.startsWith("["))
  .map(w => ({ ...w, startMs: w.startMs + leadMs, endMs: w.endMs + leadMs }));
const subtitles = captions({ words: speech, durationMs: length * 1000, reviewText: false });
const vtt = toSrt(subtitles).replace(/(\d\d),(\d{3})/g, "$1.$2");
writeFileSync(`${directory}/assets/voice.vtt`, `WEBVTT\n\n${vtt}`);
const wav = `${directory}/assets/voice.wav`;
execFileSync("ffmpeg", [
  "-v", "error", "-f", "mp3", "-i", "pipe:0", "-af",
  `volume=-4dB,adelay=${leadMs}:all=1,apad=whole_dur=${length}`,
  "-ac", "1", "-ar", "48000", "-y", wav,
], { input: Buffer.from(take.audio_base64, "base64") });
const samples = execFileSync("ffmpeg", [
  "-v", "error", "-i", wav, "-f", "s16le", "pipe:1",
]);
const stride = 48000 / fps;
if (samples.length !== length * stride * fps * 2) throw new Error("Unvollständiger Take");
// Zeichenzeit und Pegel folgen der Sprachspur, auch bei pausierter Körperzeit.
const levels = Array.from({ length: length * fps }, (_, i) => {
  let sum = 0;
  for (let j = 0; j < stride; j++) sum += samples.readInt16LE(2 * (i * stride + j)) ** 2;
  return Math.sqrt(sum / stride);
});
const peak = Math.max(...levels);
const alignment = take.alignment;
const mouths = levels.map((rms, i) => {
  const ms = (i + 0.5) * 1000 / fps;
  if (!speech.some(w => ms >= w.startMs && ms < w.endMs)) return "mouth_MBP";
  const j = alignment.character_end_times_seconds.findIndex(end => end * 1000 > ms - leadMs);
  return mouthShape(alignment.characters[j], rms / peak);
});
const impacts = cues.map((cue, i) =>
  `<audio id="thud-${i}" class="clip" src="assets/thud.wav" data-start="${impact(cue) / fps}" data-duration="0.2" data-track-index="2"></audio>`
);
const html = readFileSync("tests/minister/index.html", "utf8")
  .replace("<!-- impacts -->", impacts.join("\n"))
  .replace("/* cues */[]", JSON.stringify(cues))
  .replace("/* mouths */[]", JSON.stringify(mouths));
writeFileSync(`${directory}/index.html`, html);
