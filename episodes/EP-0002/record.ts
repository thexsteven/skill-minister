import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { synthesize } from "../../scripts/voice.ts";

const output = "exports/EP-0002/pilot.json";
if (existsSync(output)) throw new Error("Pilotaufnahme existiert bereits.");
mkdirSync("exports/EP-0002", { recursive: true });
const text = readFileSync("episodes/EP-0002/script.md", "utf8").trim();
const take = await synthesize(text);
writeFileSync(output, JSON.stringify(take), { flag: "wx" });
