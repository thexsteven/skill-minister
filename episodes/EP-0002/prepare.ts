import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { fps, impact, type Fall } from "../../scripts/minister.ts";
import { narration } from "../../scripts/narration.ts";
import { readLibrary, rulesFor } from "../../scripts/pronunciation.ts";
import { replacements } from "../../scripts/segments.ts";
import { voiceTake } from "../../scripts/voice.ts";

const directory = "dist/pilot";
const scene = "episodes/EP-0002/scenes/pilot";
const take = voiceTake.parse(JSON.parse(readFileSync("exports/EP-0002/pilot.json", "utf8")));
const text = readFileSync("episodes/EP-0002/script.md", "utf8").trim();
const patches = replacements(take, text, rulesFor(readLibrary()));
mkdirSync(`${directory}/assets`, { recursive: true });
for (const name of [
  "load.js", "minister.js", "walk.js", "minister.riv", "canvas_advanced.min.mjs", "rive.wasm", "thud.wav",
  "Inter-700.woff2", "JetBrainsMono-700.woff2", "OFL-inter.txt", "OFL-jetbrains-mono.txt",
]) {
  copyFileSync(`dist/minister/assets/${name}`, `${directory}/assets/${name}`);
}
for (const name of ["camera.js", "world.js"]) {
  copyFileSync(`dist/scripts/${name}`, `${directory}/assets/${name}`);
}
copyFileSync(`${scene}/pilot.js`, `${directory}/assets/pilot.js`);
copyFileSync("episodes/EP-0002/scenes/study.js", `${directory}/assets/study.js`);
const duration = 41.5;
export const { mouths, speech } = narration(directory, take, duration, 200, patches);
export const cue: Fall = { start: 529, variant: "minister_faceplant" };
const html = readFileSync(`${scene}/index.html`, "utf8")
  .replaceAll("DURATION", String(duration))
  .replace("IMPACT", String(impact(cue) / fps))
  .replace("/* take */{}", JSON.stringify({ mouths, cues: [cue] }));
writeFileSync(`${directory}/index.html`, html);
