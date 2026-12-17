import { execFileSync } from "node:child_process";
import { copyFileSync, readFileSync, writeFileSync } from "node:fs";
import { fps, impact, type Fall } from "../../scripts/minister.ts";

const directory = "dist/minister";
copyFileSync("tests/minister/arne.vtt", `${directory}/assets/arne.vtt`);
const take = "exports/EP-0001/arne/Arne.wav";
const start = 72.5;
const length = 10;
const cues: Fall[] = [{ start: 63, variant: "minister_faceplant" }];
const samples = execFileSync("ffmpeg", [
  "-v", "error", "-ss", String(start), "-i", take, "-t", String(length),
  "-ac", "1", "-ar", "48000", "-y", `${directory}/assets/arne.wav`,
  "-t", String(length), "-ac", "1", "-ar", "48000", "-f", "s16le", "pipe:1",
]);
const stride = 48000 / fps;
if (samples.length !== length * stride * fps * 2) throw new Error("Unvollständiger Take");
// Öffnung über die Lautstärke pro Bild steuern, unabhängig von der Körperzeit.
const levels = Array.from({ length: length * fps }, (_, i) => {
  let sum = 0;
  for (let j = 0; j < stride; j++) sum += samples.readInt16LE(2 * (i * stride + j)) ** 2;
  return Math.sqrt(sum / stride);
});
const peak = Math.max(...levels);
const mouths = levels.map((rms, i) => {
  const ratio = (rms + (levels[i - 1] ?? 0)) / (2 * peak);
  if (ratio < 0.045) return "mouth_MBP";
  if (ratio < 0.21) return "mouth_EE";
  return ratio > 0.42 ? "mouth_AA" : "mouth_OH";
});
const impacts = cues.map((cue, i) =>
  `<audio id="thud-${i}" class="clip" src="assets/thud.wav" data-start="${impact(cue) / fps}" data-duration="0.2" data-track-index="2"></audio>`
);
const html = readFileSync("tests/minister/index.html", "utf8")
  .replace("<!-- impacts -->", impacts.join("\n"))
  .replace("/* cues */[]", JSON.stringify(cues))
  .replace("/* mouths */[]", JSON.stringify(mouths));
writeFileSync(`${directory}/index.html`, html);
