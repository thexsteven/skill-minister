import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { toSrt } from "../../scripts/captions.ts";
import { readTake } from "../../scripts/elevenlabs-timing.ts";

// Lokale Montage. Die freigegebene Aufnahme wird nie erneut angefordert.
const source = "episodes/EP-0001/scenes/versand";
const out = "exports/EP-0001";
const target = "dist/ep-0001-versand";
const raw = JSON.parse(readFileSync(`${out}/take.json`, "utf8"));
const text = readFileSync("episodes/EP-0001/script.md", "utf8")
  .replaceAll("\r", "").split("\n## ")[1].trim().split("\n\n").slice(1).join("\n\n");
const mp3 = Buffer.from(raw.audio_base64, "base64");
execFileSync("ffmpeg", ["-y", "-v", "error", "-f", "mp3", "-i", "pipe:0",
  "-ar", "48000", "-ac", "1", `${out}/Daniel.wav`], { input: mp3 });
const wav = readFileSync(`${out}/Daniel.wav`);
const { timing } = readTake({ ...raw, audio_base64: wav.toString("base64") }, text);
const words = timing.words;
if (words.length !== 45 || words[38].text !== "Docker" || timing.durationMs > 20000) {
  throw new Error("Schnitt gilt nur für die freigegebene Eröffnungsprobe.");
}
const take = {
  anchors: [0, ...[3, 11, 13, 21, 22, 30, 38, 40].map(i => words[i].startMs / 1000), 20, 25],
  spans: words.map(w => [w.startMs / 1000, w.endMs / 1000]),
};
const ends = [3, 8, 11, 13, 18, 22, 26, 30, 35, 40, 45];
const cues = ends.map((end, i) => {
  const part = words.slice(ends[i - 1] ?? 0, end);
  return {
    text: part.map(w => w.text).join(" "),
    startMs: part[0].startMs,
    endMs: Math.min(words[end]?.startMs ?? 20000, words[end - 1].endMs + 120),
    review: [],
  };
});
mkdirSync(target, { recursive: true });
writeFileSync(`${out}/Versand.srt`, toSrt(cues));
writeFileSync(`${out}/schnitt.json`, JSON.stringify(take));
writeFileSync(`${out}/Daniel.mp3`, mp3);
for (const name of ["Inter-700.woff2", "OFL-inter.txt", "style.css", "motion.js"]) {
  copyFileSync(`${source}/${name}`, `${target}/${name}`);
}
const html = readFileSync(`${source}/index.html`, "utf8");
writeFileSync(`${target}/index.html`, html.replace('<script src="motion.js">',
  `<script>window.take = ${JSON.stringify(take)};</script>\n<script src="motion.js">`));
execFileSync(process.execPath, [`${source}/sound.ts`, `${out}/schnitt.json`, `${out}/effekte.wav`]);
execFileSync("ffmpeg", [
  "-y", "-v", "error", "-i", `${out}/Daniel.mp3`, "-i", `${out}/effekte.wav`,
  "-filter_complex", "[0:a]aresample=48000,pan=stereo|c0=c0|c1=c0,volume=3.5dB[voice];" +
    "[1:a]volume=-5dB[fx];[voice][fx]amix=inputs=2:duration=longest:normalize=0," +
    "alimiter=limit=0.81:level=0:latency=1",
  "-c:a", "pcm_s16le", `${target}/effekte.wav`,
]);
console.log("Take", timing.durationMs, "ms", words.length, "Wörter", cues.length, "Untertitel");
