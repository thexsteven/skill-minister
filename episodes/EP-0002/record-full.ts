import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { cached, segmentKey, synthesize } from "../../scripts/voice.ts";
import { readLibrary, rulesFor } from "../../scripts/pronunciation.ts";

const chapters: { id: string; text: string }[] = JSON.parse(readFileSync("episodes/EP-0002/chapters.json", "utf8"));
// Im Hörtest las die Stimme das DB deutsch. Die geprüfte Variante gilt nur für diese Folge.
export function episodeRules() {
  const entries = readLibrary();
  const approved = rulesFor(entries);
  return rulesFor(entries, true).filter(
    r => ["InfluxDB", "Linux"].includes(r.term) || approved.some(active => active.term === r.term),
  );
}
if (import.meta.main) {
  const rules = episodeRules();
  const dir = "exports/EP-0002/speech";
  mkdirSync(dir, { recursive: true });
  for (const { id, text } of chapters) {
    const key = segmentKey(text, rules);
    const known = cached(key);
    if (!known && !process.argv.includes("--record")) throw new Error(`Freigegebene Aufnahme fehlt: ${id}`);
    const take = known ?? (await synthesize(text, 0.5, rules));
    writeFileSync(`${dir}/${id}.mp3`, Buffer.from(take.audio_base64, "base64"));
    console.log(id, take.alignment.character_end_times_seconds.at(-1), known ? "Cache" : "neu");
  }
}
