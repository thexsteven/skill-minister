import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { z } from "zod";
import { speechResponse } from "./elevenlabs-timing.ts";
import { eleven, folder, hash, locator, readLibrary, type Rule, rulesFor } from "./pronunciation.ts";

export const voice = {
  name: "Captain Comedy",
  id: "8tJgFGd1nr7H5KLTvjjt",
  model_id: "eleven_v3",
  language_code: "de",
} as const;

export const voiceTake = speechResponse.extend({
  voice: z.object({
    id: z.literal(voice.id),
    model_id: z.literal(voice.model_id),
    language_code: z.literal(voice.language_code),
  }),
  text: z.string().min(1),
  spoken: speechResponse.shape.alignment.optional(),
  key: z.string().optional(),
  stability: z.number().optional(),
  rules: z.array(z.object({ term: z.string(), alias: z.string() })).optional(),
}).refine(take => take.alignment.characters.join("") === take.text, "Zeitmarken passen nicht zum Text");
export type Take = z.infer<typeof voiceTake>;
type Alignment = Take["alignment"];

export function pronunciation(text: string, rules: Rule[]) {
  const aliases = new Map(rules.map(r => [r.term, r.alias]));
  const pattern = [...aliases.keys()].sort((a,b) => b.length - a.length)
    .map(s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|");
  const parts: { original: string; spoken: string }[] = [];
  let cursor = 0;
  if (pattern) {
    const re = new RegExp(`\\[[^\\]]*\\]|(?<![\\p{L}\\p{N}_])(?:${pattern})(?![\\p{L}\\p{N}_])`, "gu");
    for (const match of text.matchAll(re)) {
      const alias = aliases.get(match[0]);
      if (!alias) continue;
      const before = text.slice(cursor, match.index);
      parts.push({ original: before, spoken: before }, { original: match[0], spoken: alias });
      cursor = match.index + match[0].length;
    }
  }
  const last = text.slice(cursor);
  parts.push({ original: last, spoken: last });
  const spoken = parts.map(p => p.spoken).join("");
  return { parts, spoken };
}

// Nur die ersetzten Zeichen auf ihr ursprüngliches Wort abbilden. Die Mundspur behält die Lautzeiten.
export function originalAlignment(parts: ReturnType<typeof pronunciation>["parts"], data: Alignment) {
  if (parts.map(p => p.spoken).join("") !== data.characters.join("")) throw new Error("Unpassende Alias-Zeitmarken");
  const result: Alignment = { characters: [], character_start_times_seconds: [], character_end_times_seconds: [] };
  let index = 0;
  for (const { original, spoken } of parts) {
    const chars = Array.from(original);
    const count = Array.from(spoken).length;
    const start = data.character_start_times_seconds[index];
    const end = data.character_end_times_seconds[index + count - 1];
    for (const [i, char] of chars.entries()) {
      result.characters.push(char);
      result.character_start_times_seconds.push(original === spoken ? data.character_start_times_seconds[index+i]
        : i === 0 ? start : start + (end - start) * i / chars.length);
      result.character_end_times_seconds.push(original === spoken ? data.character_end_times_seconds[index+i]
        : i === chars.length - 1 ? end : start + (end - start) * (i+1) / chars.length);
    }
    index += count;
  }
  return result;
}

export function segmentKey(text: string, rules: Rule[], stability = 0.5) {
  return hash([voice, stability, text, pronunciation(text, rules).spoken]);
}

export function cached(key: string) {
  if (!/^[a-f0-9]{64}$/.test(key)) throw new Error("Ungültige Aufnahme");
  const file = `${folder}/${key}.json`;
  if (!existsSync(file)) return;
  const take = voiceTake.parse(JSON.parse(readFileSync(file, "utf8")));
  if (take.key !== key) throw new Error("Falscher Audio-Cache");
  return take;
}

export async function synthesize(text: string, stability: 0 | 0.5 | 1 = 0.5, rules = rulesFor(readLibrary())) {
  const key = segmentKey(text, rules, stability);
  const known = cached(key);
  if (known) return known;
  const { parts, spoken } = pronunciation(text, rules);
  const dictionary = spoken !== text ? locator(rules) : undefined;
  const request = (remote?: typeof dictionary) => eleven(`text-to-speech/${voice.id}/with-timestamps`, {
    text: remote ? text : spoken, model_id: voice.model_id, language_code: voice.language_code,
    voice_settings: { stability },
    ...(remote ? { pronunciation_dictionary_locators: [remote] } : {}),
  });
  const raw = speechResponse.parse(await request(dictionary).catch(error => {
    if (dictionary && error.message === "ElevenLabs HTTP 401 (missing_permissions)") return request();
    throw error;
  }));
  const mapped = raw.alignment.characters.join("") === text ? raw.alignment : originalAlignment(parts, raw.alignment);
  const take = voiceTake.parse({
    ...raw, key, voice, text, stability, rules, alignment: mapped, spoken: raw.normalized_alignment ?? raw.alignment,
  });
  mkdirSync(folder, { recursive: true });
  writeFileSync(`${folder}/${key}.json`, JSON.stringify(take));
  return take;
}
