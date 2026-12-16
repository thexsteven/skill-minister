import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { toSrt } from "../../scripts/captions.ts";
import { words } from "../../scripts/elevenlabs-timing.ts";

// Lokaler Schnitt des einmal aufgenommenen Arne-Takes. Kein Netzaufruf.
const ep = "episodes/EP-0001";
const src = `${ep}/scenes/versand`;
const out = "exports/EP-0001/arne";
const input = JSON.parse(readFileSync(`${out}/arne.json`, "utf8"));
const chapters = readFileSync(`${ep}/script.md`, "utf8").replaceAll("\r", "")
  .split("\n## ").slice(1).map(s => s.slice(s.indexOf("\n")).trim());
if (chapters.join("\n\n") !== input.alignment.characters.join("")) throw Error("Falscher Take");
writeFileSync(`${out}/Arne-original.mp3`, Buffer.from(input.audio_base64, "base64"));
const seconds = Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration",
  "-of", "csv=p=0", `${out}/Arne-original.mp3`]));
const list = words(input.alignment, seconds * 1000);
const spans = list.map(w => [w.startMs / 1000, w.endMs / 1000]);
if (list.length !== 805 || Math.abs(seconds - 348.717) > 0.05) throw Error("Schnitt überprüfen");
const anchors = [0, ...[3, 11, 13, 21, 22, 30, 38, 40, 45, 54].map(i => spans[i][0])];
const cuts = [0, 128, 333, 557, 747].map(i => Math.round(spans[i][0] * 30));
cuts.push(Math.round(seconds + 2) * 30);
writeFileSync(`${out}/arne-zeit.json`, JSON.stringify({ spans, anchors, cuts }));

// Jeweils einen Satz an gut lesbaren Wortgrenzen in bis zu zwei Zeilen teilen.
const cues = [];
for (let i = 0; i < list.length;) {
  let end = i + 1;
  let line = list[i].text;
  while (end < list.length && ![155, 176, 242, 327].includes(end) && !/[.!?]“?$/.test(line) &&
    line.length + list[end].text.length < 70 && !(line.length >= 30 && line.endsWith(","))) {
    line += ` ${list[end++].text}`;
  }
  if (line.length > 39) {
    const breaks = [...line.matchAll(/ /g)].map(m => m.index)
      .filter(n => n <= 42 && line.length - n <= 43);
    breaks.sort((a, b) => Math.abs(a - line.length / 2) - Math.abs(b - line.length / 2));
    if (breaks.length) line = `${line.slice(0, breaks[0])}\n${line.slice(breaks[0] + 1)}`;
  }
  const startMs = list[i].startMs;
  const endMs = Math.min(list[end]?.startMs ?? cuts[cuts.length - 1] / 30 * 1000, Math.max(startMs + 960, list[end - 1].endMs + 200));
  cues.push({ startMs, endMs, text: line, review: [] });
  i = end;
}
writeFileSync(`${out}/Arne.srt`, toSrt(cues));
console.log(seconds, "s", list.length, "Wörter", cues.length, "Untertitel", cuts);

// Bild in fünf framegenauen Teilen. Ton wird erst am Ende durchgängig angelegt.
for (let i = 0; i + 1 < cuts.length; i++) {
  const dst = `dist/arne-faxamt-${i}`;
  mkdirSync(dst, { recursive: true });
  for (const file of ["Inter-700.woff2", "JetBrainsMono-700.woff2", "OFL-inter.txt",
    "OFL-jetbrains-mono.txt", "style.css", "motion.js", "film.js", "vor.png", "nach.png"]) {
    copyFileSync(`${src}/${file}`, `${dst}/${file}`);
  }
  const take = { spans, anchors, offset: cuts[i] / 30 };
  // Die beiden realen Browserbilder bleiben zwischen den Frames im DOM.
  const screens = ["vor", "nach"].map(name => {
    const png = readFileSync(`${src}/${name}.png`).toString("base64");
    return `<image id="${name}" href="data:image/png;base64,${png}" width="1412" height="535"/>`;
  }).join("");
  const page = readFileSync(`${src}/index.html`, "utf8")
    .replace('data-duration="25"', `data-duration="${(cuts[i + 1] - cuts[i]) / 30}"`)
    .replace(/<audio .*<\/audio>/, "")
    .replace('<g id="room"', '<g id="opening" data-layout-allow-overflow><g id="room"')
    .replace("</svg>", '</g><g id="film" data-layout-allow-overflow></g>' +
      `<g id="live" opacity="0" data-layout-allow-overflow>${screens}</g><g id="front" data-layout-allow-overflow></g></svg>`)
    .replace("</head>", '<style>@font-face{font-family:Code;font-weight:700;src:url(JetBrainsMono-700.woff2)}</style></head>')
    .replace('<script src="motion.js"></script>',
      `<script>window.take=${JSON.stringify(take)}</script><script src="film.js"></script><script src="motion.js"></script>`);
  writeFileSync(`${dst}/index.html`, page);
}
