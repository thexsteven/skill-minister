import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { synthesize } from "../../scripts/voice.ts";

const intro = "Mit Docker kann der Entwickler die Anwendung zusammen mit dem passenden Python und den nötigen Dateien verpacken.";
const close = "Daraus starten wir einen Container.";
const variants = [
  ["trocken", `${intro} ${close}`, 1],
  ["sarkastisch", `${intro} [sarcastic] ${close}`, 0.5],
  ["pointiert", `[sighs] ${intro} [mischievously] ${close}`, 0],
] as const;

const folder = "exports/minister";
mkdirSync(folder, { recursive: true });
const variant = variants.find(([name]) => name === process.argv[2]);
if (!variant) throw new Error("Probe wählen: trocken, sarkastisch oder pointiert");
const [name, text, stability] = variant;
const path = `${folder}/${name}`;
if (existsSync(`${path}.json`) || existsSync(`${path}.mp3`)) {
  throw new Error("Aufnahme existiert bereits.");
}
const take = await synthesize(text, stability);
writeFileSync(`${path}.json`, JSON.stringify(take), { flag: "wx" });
writeFileSync(`${path}.mp3`, Buffer.from(take.audio_base64, "base64"), { flag: "wx" });
console.log(`${path}.mp3 · ${text.length} Zeichen`);
