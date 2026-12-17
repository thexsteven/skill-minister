import { copyFileSync, mkdirSync, writeFileSync } from "node:fs";

const dir = "dist/minister";
const assets = `${dir}/assets`;
const runtime = "node_modules/@rive-app/canvas-advanced";
mkdirSync(assets, { recursive: true });
copyFileSync("assets/minister/build/skill-minister-rig.riv", `${assets}/minister.riv`);
copyFileSync("dist/scripts/minister.js", `${assets}/minister.js`);
copyFileSync("dist/scripts/walk.js", `${assets}/walk.js`);
copyFileSync(`${runtime}/canvas_advanced.mjs`, `${assets}/canvas_advanced.min.mjs`);
copyFileSync(`${runtime}/rive.wasm`, `${assets}/rive.wasm`);
for (const font of ["Inter-700.woff2", "JetBrainsMono-700.woff2", "OFL-inter.txt", "OFL-jetbrains-mono.txt"]) {
  copyFileSync(`episodes/EP-0001/scenes/versand/${font}`, `${assets}/${font}`);
}
copyFileSync("tests/minister/playground.html", `${dir}/playground.html`);
copyFileSync("tests/minister/pronunciation.html", `${dir}/pronunciation.html`);
copyFileSync("tests/minister/load.js", `${assets}/load.js`);

// Gedämpfter Stoß aus einem ausklingenden Sinus und gefiltertem Rauschen.
const rate = 48000;
const samples = 9600;
const wav = Buffer.alloc(44 + samples * 2);
wav.write("RIFF");
wav.writeUInt32LE(wav.length - 8, 4);
wav.write("WAVEfmt ", 8);
wav.writeUInt32LE(16, 16);
wav.writeUInt16LE(1, 20);
wav.writeUInt16LE(1, 22);
wav.writeUInt32LE(rate, 24);
wav.writeUInt32LE(2 * rate, 28);
wav.writeUInt16LE(2, 32);
wav.writeUInt16LE(16, 34);
wav.write("data", 36);
wav.writeUInt32LE(samples * 2, 40);
let seed = 7309;
let noise = 0;
for (let i = 0; i < samples; i++) {
  const t = i / rate;
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  noise += (seed / 2147483648 - 1 - noise) * 0.13;
  const tone = Math.sin(2 * Math.PI * (131 * t - 228 * t * t));
  const env = Math.min(1, t * 560, (0.2 - t) * 120);
  wav.writeInt16LE(14500 * env * (tone * Math.exp(-32 * t) + noise * Math.exp(-58 * t)), 44 + 2 * i);
}
writeFileSync(`${assets}/thud.wav`, wav);
