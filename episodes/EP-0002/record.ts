import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { cached, synthesize, voiceTake } from "../../scripts/voice.ts";
import { readLibrary, rulesFor } from "../../scripts/pronunciation.ts";
import { changes } from "../../scripts/segments.ts";

const output = "exports/EP-0002/pilot.json";
mkdirSync("exports/EP-0002", { recursive: true });
const text = readFileSync("episodes/EP-0002/script.md", "utf8").trim();
if (existsSync(output)) {
  const base = voiceTake.parse(JSON.parse(readFileSync(output, "utf8")));
  const rules = rulesFor(readLibrary());
  for (const change of changes(base, text, rules)) {
    console.log(cached(change.key) ? "Cache" : "Aufnahme", change.text);
    await synthesize(change.text, 0.5, rules);
  }
} else {
  const take = await synthesize(text);
  writeFileSync(output, JSON.stringify(take), { flag: "wx" });
}
